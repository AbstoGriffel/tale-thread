#!/usr/bin/env python3
"""Simulator — auto-player chạy engine loop doc 05 §10 trên content thật.
Chạy: python3 engine/simulate.py --lives 3 --seed 7
Xuất transcript engine/runs/life_N.md + bảng tổng kết. Báo starvation nếu pool cạn."""
import sys, random, yaml
from pathlib import Path
from collections import defaultdict

ROOT = Path(__file__).resolve().parent.parent / "content"
RUNS = Path(__file__).resolve().parent / "runs"

def load(p):
    with open(p, encoding="utf-8") as fh: return yaml.safe_load(fh)

CFG = load(ROOT / "core/config.yaml")
STAGES = {int(k): v for k, v in CFG["stages"].items()}
LIFE_STAGE = CFG["life_stage"]
LIGHTS = CFG["lights"]["human"]
SOUL_NAMES = {s["soul_id"]: s["name_pool"][0] for s in load(ROOT / "core/souls.yaml")["souls"]}

def life_stage_of(age):
    for name, (a, b) in LIFE_STAGE.items():
        if a <= age <= b: return name
    return "twilight"

def load_content(pack="farmer"):
    pdir = ROOT / "packs" / pack
    mp = load(pdir / "manifest.yaml")["pack"]
    storylets, deaths = [], []
    for fn in mp["files"]["storylets"]:
        storylets += load(pdir / fn).get("storylets") or []
    deaths += load(pdir / mp["files"]["deaths"]).get("deaths") or []
    for p in sorted((ROOT / "packs/common_human").glob("*.yaml")):
        d = load(p)
        storylets += d.get("storylets") or []
        deaths += d.get("deaths") or []
    return mp, storylets, deaths

class Life:
    def __init__(self, mp, rng, ledger, karma, life_no):
        self.rng, self.ledger, self.life_no = rng, ledger, life_no
        self.origin = {k: rng.choice(v["values"]) for k, v in mp["origins"].items()}
        ss = mp["start_state"]
        self.lights = dict(ss["base"])
        self.stats = dict(ss.get("stats", {s: 5 for s in CFG["stats"]["names"]}))
        self.flags = set()
        for pat, st in (ss.get("by_origin") or {}).items():
            kv = pat.strip("{}").split(":")
            if self.origin.get(kv[0].strip()) == kv[1].strip():
                self.flags |= set(st.get("flags", []))
        self.marital, self.life_karma, self.karma = "single", 0, karma
        self.traits, self.items, self.tales = set(), set(), []
        self.drawn, self.pinned = set(), []
        self.affection = defaultdict(lambda: 5)
        self.met = set()
        self.dead, self.death_cause, self.age = False, None, 0
        self.log, self.beats, self.decisions = [], 0, 0
        self.strong = []   # (soul, kind) tương tác mạnh → debts kiếp sau

    def band(self):
        return "good" if self.life_karma >= CFG["life_karma"]["band_good"] else \
               "evil" if self.life_karma <= CFG["life_karma"]["band_evil"] else "neutral"

    def light_shift(self, name, d):
        states = LIGHTS[name]["states"]
        i = max(0, min(len(states) - 1, states.index(self.lights[name]) + d))
        self.lights[name] = states[i]

    def apply(self, effs, soul_ctx=None):
        for e in effs or []:
            op = next(iter(e))
            v = e[op]
            if op == "stat": self.stats[v] = max(0, min(CFG["stats"]["max"], self.stats[v] + e["delta"]))
            elif op == "light": self.light_shift(v, e["delta"])
            elif op == "set" and v == "marital": self.marital = e["value"]
            elif op == "flag":
                (self.flags.discard if e.get("value") is False else self.flags.add)(v)
            elif op == "life_karma":
                self.life_karma += v
                if abs(v) >= 5 and soul_ctx:
                    self.strong.append((soul_ctx, "harmed" if v < 0 else "helped"))
            elif op == "affection":
                s = soul_ctx if v in ("{soul}", "{creditor}") else v
                if s:
                    self.affection[s] += e["delta"]; self.met.add(s)
                    if e["delta"] <= -2: self.strong.append((s, "harmed"))
                    elif e["delta"] >= 3: self.strong.append((s, "helped"))
            elif op == "settle_debt":
                s = soul_ctx if v in ("{soul}", "{creditor}") else v
                for d in self.ledger.get(s, []): d["settled"] = True
            elif op == "escalate_debt":
                s = soul_ctx if v in ("{soul}", "{creditor}") else v
                for d in self.ledger.get(s, []): d["escalated"] = True
            elif op == "reward_trait": self.traits.add(v)
            elif op == "gain_item": self.items.add(v)
            elif op == "lose_item": self.items.discard(v)

    def unsettled(self, direction):
        return [s for s, ds in self.ledger.items()
                if any(not d["settled"] and d["direction"] == direction for d in ds)]

    def cond_ok(self, s, hook_now):
        c = s.get("conditions") or {}
        if s.get("hook") and s["hook"] != hook_now: return False
        if s.get("one_time") and s["id"] in self.drawn: return False
        if "age_range" in c and not (c["age_range"][0] <= self.age <= c["age_range"][1]): return False
        if "stage_range" in c:
            st = self.stage_idx
            if not (c["stage_range"][0] <= st <= c["stage_range"][1]): return False
        if "life_stage" in c:
            ls = c["life_stage"]; ls = ls if isinstance(ls, list) else [ls]
            if life_stage_of(self.age) not in ls: return False
        if "origin" in c:
            for k, v in c["origin"].items():
                vals = v if isinstance(v, list) else [v]
                if self.origin.get(k) not in vals: return False
        for key, cur in (("marital", self.marital), ("wealth", self.lights["wealth"]),
                         ("health", self.lights["health"]), ("life_karma_band", self.band())):
            if key in c:
                vals = c[key]; vals = vals if isinstance(vals, list) else [vals]
                if cur not in vals: return False
        if any(f not in self.flags for f in c.get("flags_required", [])): return False
        if any(f in self.flags for f in c.get("flags_forbidden", [])): return False
        if "requires_trait" in c and c["requires_trait"] not in self.traits: return False
        if "requires_title" in c: return False   # sim chưa trang bị loadout
        if "cross_life" in c:
            d = c["cross_life"]["has_unsettled_debt"]
            if not self.unsettled(d): return False
        return True

def weighted(rng, items, key=lambda x: x.get("weight", 3)):
    tot = sum(key(i) for i in items)
    r = rng.uniform(0, tot)
    for i in items:
        r -= key(i)
        if r <= 0: return i
    return items[-1]

def choice_text(c): return c.get("text") or c.get("text_template", "")

def play_life(mp, storylets, deaths, rng, ledger, karma, life_no, starve):
    L = Life(mp, rng, ledger, karma, life_no)
    L.log.append(f"# Kiếp {life_no} — Nông Dân | origin: {L.origin['sex']}/{L.origin['birth_order']} | karma vào kiếp: {karma}")
    # có nợ tồn đọng → engine châm ngòi 1 lá nghiệp quả ở tuổi trưởng thành (doc 02 §10)
    karmic_stage = rng.randint(2, 5) if (L.unsettled("i_owe") or L.unsettled("owed_to_me")) else -1
    for st, scfg in STAGES.items():
        if L.dead: break
        L.stage_idx = st
        lo, hi = scfg["ages"]
        hook_now = None
        if rng.random() < CFG["hooks"]["fire_chance_per_stage"]:
            cands = [h for h, ss in CFG["hooks"]["allowed_stages"].items() if st in ss]
            if cands: hook_now = rng.choice(cands)
        L.log.append(f"\n## Stage {st} (tuổi {lo}–{hi})" + (f" — thời thế: {hook_now}" if hook_now else ""))
        beats = scfg["beats"]
        hook_beat = rng.randrange(beats) if hook_now else -1
        for b in range(beats):
            if L.dead: break
            L.age = min(111, lo + round((hi - lo) * (b + 1) / (beats + 1)))
            L.beats += 1
            eff = STAGES[st]["death_rate"] * (1 - CFG["death"]["fortune_k"] * L.stats["fortune"])
            eff = max(CFG["death"]["rate_floor"], eff)
            if rng.random() < eff:
                pool = [d for d in deaths if d["stage_range"][0] <= st <= d["stage_range"][1]
                        and all(L.origin.get(k) == v for k, v in (d.get("origin") or {}).items())]
                if pool:
                    d = weighted(rng, pool, key=lambda x: x.get("draw_weight", 3))
                    leth = d["lethality"]
                    for mk, mods in (d.get("modifiers") or {}).items():
                        if mk in LIGHTS: leth += mods.get(L.lights[mk], 0)
                        elif mk in L.stats: leth += mods.get("per_point", 0) * L.stats[mk]
                    took = None
                    if d.get("choice") and rng.random() < 0.6:
                        took = d["choice"][0]
                        L.apply(took.get("effects"))
                        leth = took.get("lethality", leth)
                    leth = max(0.02, min(0.98, leth))
                    if rng.random() < leth:
                        L.dead, L.death_cause = True, d["id"]
                        L.log.append(f"- 💀 tuổi {L.age}: **{d['id']}** — {d.get('death_text','')}")
                    else:
                        L.log.append(f"- ⚠ tuổi {L.age}: thoát chết `{d['id']}`" +
                                     (f" (đã chọn: {choice_text(took)})" if took else "") +
                                     f" — {d.get('survive_text','')}")
                    continue
            # lá thường: ưu tiên pinned (thread), rồi hook beat, rồi pool
            card = None
            L.pinned = [p for p in L.pinned if p not in L.drawn]
            for pid in list(L.pinned):
                cand = next((s for s in storylets if s["id"] == pid), None)
                if cand and L.cond_ok(cand, hook_now):
                    card = cand; L.pinned.remove(pid); break
            if card is None and st == karmic_stage:
                pool = [s for s in storylets
                        if "cross_life" in (s.get("conditions") or {}) and L.cond_ok(s, None)]
                if pool:
                    card = weighted(rng, pool); karmic_stage = -1
            if card is None:
                want_hook = hook_now if b == hook_beat else None
                pool = [s for s in storylets if L.cond_ok(s, want_hook)
                        and (bool(s.get("hook")) == bool(want_hook))]
                if not pool:
                    pool = [s for s in storylets if L.cond_ok(s, None) and not s.get("hook")]
                if not pool:
                    starve.append((life_no, st, L.age)); continue
                fresh = [s for s in pool if s["id"] not in L.drawn]
                card = weighted(rng, fresh or pool)
            L.drawn.add(card["id"])
            soul = card.get("character")
            if soul in ("{creditor}",):
                cands = L.unsettled("i_owe") + L.unsettled("owed_to_me")
                soul = rng.choice(cands) if cands else None
            if soul: L.met.add(soul)
            chs = card.get("choices") or []
            line = f"- tuổi {L.age}: `{card['id']}`"
            if chs:
                # lấp slot động
                opts = []
                for c in chs:
                    if c.get("kind") == "slot" or "slot" in c:
                        cands = [s for s in L.met if L.affection[s] >= 6][:c.get("take", 2)]
                        for s in cands:
                            opts.append((c, s))
                    else:
                        opts.append((c, soul))
                if not opts: continue
                c, csoul = opts[rng.randrange(len(opts))]
                L.decisions += 1
                res, br = "", {}
                if c.get("check"):
                    ok = L.stats[c["check"]["stat"]] + rng.randint(1, 10) >= c["check"]["difficulty"]
                    br = c.get("on_success" if ok else "on_fail") or {}
                    L.apply(br.get("effects"), csoul)
                    res = "✓" if ok else "✗"
                else:
                    L.apply(c.get("effects"), csoul)
                if c.get("seed", {}).get("flag"): L.flags.add(c["seed"]["flag"])
                for src in (c, br):
                    if src.get("branch"): L.pinned.insert(0, src["branch"])
                    if src.get("leads_to"): L.pinned.append(src["leads_to"])
                for e in (c.get("effects") or []) + (br.get("effects") or []):
                    if next(iter(e), None) == "branch": L.pinned.insert(0, e["branch"])
                nm = SOUL_NAMES.get(csoul, csoul or "")
                line += f" → chọn: {choice_text(c).replace('{name}', nm)} {res}"
            else:
                L.apply(card.get("effects"))
            if card.get("payoff", {}).get("tale_title"):
                L.tales.append(card["payoff"]["tale_title"])
                line += f" 📖 «{card['payoff']['tale_title']}»"
            L.log.append(line)
    if not L.dead:
        L.dead, L.death_cause, L.age = True, "heaven_calls_111", 111
        L.log.append("- 💀 tuổi 111: trời gọi, hưởng trọn kiếp người.")
    return L

def judge(L, karma):
    w = CFG["life_score_weights"]
    score = (L.age * w["longevity_per_year"] + len(L.tales) * w["tale_each"]
             + w["wealth_peak"][L.lights["wealth"]]
             + (w["fame_each"] if "village_respect" in L.flags else 0)
             + (300 if "has_children" in L.flags else 0)
             + sum(w["bond_settled_each"] for s, ds in L.ledger.items()
                   for d in ds if d.get("settled")))
    band = L.band()
    nk = karma
    if band == "evil": nk = max(0, karma - 1)
    elif band == "good": nk = min(10, karma + 1)
    else: nk = karma + (1 if karma < 5 else -1 if karma > 5 else 0)
    return score, band, nk

def carry_ledger(L):
    led = {}
    for s, ds in L.ledger.items():
        keep = [d for d in ds if not d["settled"]]
        if keep: led[s] = keep
    for s, kind in L.strong:
        if not s: continue
        led.setdefault(s, []).append(
            {"kind": kind, "direction": "i_owe" if kind == "harmed" else "owed_to_me",
             "settled": False})
    return led

def main():
    lives = int(sys.argv[sys.argv.index("--lives") + 1]) if "--lives" in sys.argv else 3
    seed = int(sys.argv[sys.argv.index("--seed") + 1]) if "--seed" in sys.argv else 7
    mp, storylets, deaths = load_content()
    RUNS.mkdir(exist_ok=True)
    rng = random.Random(seed)
    ledger, karma, starve, summary = {}, CFG["karma"]["start"], [], []
    for n in range(1, lives + 1):
        L = play_life(mp, storylets, deaths, rng, ledger, karma, n, starve)
        score, band, karma2 = judge(L, karma)
        L.log.append(f"\n## Diêm Vương: xu hướng **{band}** (life_karma {L.life_karma:+d}) | "
                     f"Điểm Cuộc Đời **{score}** | karma {karma} → {karma2} | "
                     f"truyện: {', '.join(L.tales) or '—'} | chết: {L.death_cause} (tuổi {L.age})")
        (RUNS / f"life_{n}.md").write_text("\n".join(L.log), encoding="utf-8")
        summary.append((n, f"{L.origin['sex']}/{L.origin['birth_order']}", L.age, L.beats,
                        L.decisions, L.life_karma, band, score, len(L.tales), L.death_cause))
        ledger, karma = carry_ledger(L), karma2
    print(f"{'kiếp':>4} {'origin':<16} {'thọ':>4} {'beat':>5} {'quyết':>6} {'karma_kiếp':>10} "
          f"{'band':<8} {'điểm':>6} {'truyện':>6}  cách chết")
    for r in summary:
        print(f"{r[0]:>4} {r[1]:<16} {r[2]:>4} {r[3]:>5} {r[4]:>6} {r[5]:>10} {r[6]:<8} "
              f"{r[7]:>6} {r[8]:>6}  {r[9]}")
    if starve:
        print(f"\n⚠ STARVATION {len(starve)} lần: {starve[:10]}"); return 1
    print(f"\nTranscript: engine/runs/life_1..{lives}.md")
    return 0

if __name__ == "__main__":
    sys.exit(main())
