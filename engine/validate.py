#!/usr/bin/env python3
"""Validator content pack (doc 05 §3.10-§3.11): schema, Effects DSL, registry refs,
flag logic, coverage. Chạy: python3 engine/validate.py [--pack farmer]
Exit 1 nếu có ERROR."""
import sys, yaml, itertools
from pathlib import Path
from collections import defaultdict

ROOT = Path(__file__).resolve().parent.parent / "content"
ERRORS, WARNINGS = [], []

def err(f, msg): ERRORS.append(f"[{f}] {msg}")
def warn(f, msg): WARNINGS.append(f"[{f}] {msg}")

def load(p):
    with open(p, encoding="utf-8") as fh:
        return yaml.safe_load(fh)

# ---------- registries ----------
CFG = load(ROOT / "core/config.yaml")
SOULS = {s["soul_id"] for s in load(ROOT / "core/souls.yaml")["souls"]}
LOCS = {l["loc_id"] for l in load(ROOT / "core/locations.yaml")["locations"]}
OBJS = {o["obj_id"] for o in load(ROOT / "core/objects.yaml")["objects"]}
TRAITS = {t["trait_id"] for t in load(ROOT / "core/traits.yaml")["traits"]}
TITLES = {t["title_id"] for t in load(ROOT / "core/titles.yaml")["titles"]}
HOOKS = set(CFG["hooks"]["list"])
STAGES = {int(k): v for k, v in CFG["stages"].items()}
LIFE_STAGE = CFG["life_stage"]
STATS = set(CFG["stats"]["names"])
LIGHTS = {k: v["states"] for k, v in CFG["lights"]["human"].items()}

TONES = {"peaceful", "dark", "tragic", "chaos", "noble", "zen"}
TYPES = {"choice", "skill_check", "passive", "tale_step"}
WEAVES = {"flat", "reactive", "deep"}
COND_KEYS = {"life_stage", "age_range", "stage_range", "origin", "location", "marital",
             "wealth", "health", "life_karma_band", "flags_required", "flags_forbidden",
             "requires_trait", "requires_title", "cross_life", "occupation", "era"}
BANDS = {"good", "neutral", "evil"}
MARITAL = {"single", "married", "widowed"}
PLACEHOLDERS = {"{soul}", "{creditor}", "{name}", "{place}"}
EFFECT_OPS = {"stat", "light", "set", "flag", "life_karma", "affection", "log_debt",
              "settle_debt", "escalate_debt", "reward_trait", "unlock_thread", "branch",
              "gain_item", "lose_item"}
ENGINE_FLAGS = {"daughter_duties", "family_burden", "least_expected"}

def stages_for_ages(lo, hi):
    return {i for i, s in STAGES.items() if not (hi < s["ages"][0] or lo > s["ages"][1])}

def card_stages(cond):
    """Tập stage mà lá có thể xuất hiện (bỏ qua flag/state)."""
    if not cond: return set(STAGES)
    out = set(STAGES)
    if "stage_range" in cond:
        a, b = cond["stage_range"]; out &= set(range(a, b + 1))
    if "age_range" in cond:
        a, b = cond["age_range"]; out &= stages_for_ages(a, b)
    if "life_stage" in cond:
        ls = cond["life_stage"]; ls = ls if isinstance(ls, list) else [ls]
        acc = set()
        for x in ls:
            if x in LIFE_STAGE:
                acc |= stages_for_ages(*LIFE_STAGE[x])
        out &= acc
    return out

def check_effects(f, sid, effs, ctx=""):
    if effs is None: return
    if not isinstance(effs, list):
        err(f, f"{sid}: effects{ctx} phải là LIST (Effects DSL)"); return
    for e in effs:
        if not isinstance(e, dict) or not e:
            err(f, f"{sid}: effect{ctx} rỗng/không phải dict: {e!r}"); continue
        op = next(iter(e))
        if op not in EFFECT_OPS:
            err(f, f"{sid}: op lạ '{op}'{ctx}"); continue
        v = e[op]
        if op == "stat" and (v not in STATS or "delta" not in e):
            err(f, f"{sid}: stat effect sai: {e}")
        elif op == "light" and (v not in LIGHTS or "delta" not in e):
            err(f, f"{sid}: light effect sai: {e}")
        elif op == "set":
            if v == "marital" and e.get("value") not in MARITAL:
                err(f, f"{sid}: set marital giá trị lạ: {e}")
        elif op == "affection":
            if v not in SOULS and v not in PLACEHOLDERS:
                err(f, f"{sid}: affection trỏ soul lạ '{v}'")
            if "delta" not in e: err(f, f"{sid}: affection thiếu delta: {e}")
        elif op in ("settle_debt", "escalate_debt", "log_debt"):
            if v not in SOULS and v not in PLACEHOLDERS:
                err(f, f"{sid}: {op} trỏ '{v}' lạ")
        elif op == "reward_trait" and v not in TRAITS:
            err(f, f"{sid}: reward_trait '{v}' không có trong TRAITS")
        elif op in ("gain_item", "lose_item") and v not in OBJS:
            err(f, f"{sid}: {op} '{v}' không có trong OBJECTS")
        elif op == "life_karma" and not isinstance(v, int):
            err(f, f"{sid}: life_karma phải là số nguyên: {e}")

def check_conditions(f, sid, cond, manifest):
    if cond is None: return
    for k in cond:
        if k not in COND_KEYS: err(f, f"{sid}: condition key lạ '{k}'")
    if "location" in cond:
        locs = cond["location"]; locs = locs if isinstance(locs, list) else [locs]
        for l in locs:
            if l not in LOCS: err(f, f"{sid}: location '{l}' không có trong registry")
    if "origin" in cond:
        dims = manifest["pack"]["origins"]
        for dk, dv in cond["origin"].items():
            if dk not in dims: err(f, f"{sid}: origin dim lạ '{dk}'")
            else:
                vals = dv if isinstance(dv, list) else [dv]
                for x in vals:
                    if x not in dims[dk]["values"]: err(f, f"{sid}: origin {dk}='{x}' lạ")
    for key, dom in (("marital", MARITAL), ("life_karma_band", BANDS),
                     ("wealth", set(LIGHTS["wealth"])), ("health", set(LIGHTS["health"]))):
        if key in cond:
            vals = cond[key]; vals = vals if isinstance(vals, list) else [vals]
            for x in vals:
                if x not in dom: err(f, f"{sid}: {key}='{x}' lạ")
    if "requires_trait" in cond and cond["requires_trait"] not in TRAITS:
        err(f, f"{sid}: requires_trait '{cond['requires_trait']}' lạ")
    if "requires_title" in cond and cond["requires_title"] not in TITLES:
        err(f, f"{sid}: requires_title '{cond['requires_title']}' lạ")
    if "cross_life" in cond:
        d = cond["cross_life"].get("has_unsettled_debt")
        if d not in ("i_owe", "owed_to_me"):
            err(f, f"{sid}: cross_life sai: {cond['cross_life']}")
    if "life_stage" in cond:
        ls = cond["life_stage"]; ls = ls if isinstance(ls, list) else [ls]
        for x in ls:
            if x not in LIFE_STAGE: err(f, f"{sid}: life_stage '{x}' lạ")

def vn_len(t): return len((t or "").split())

# ---------- load content ----------
def main(pack_id="farmer"):
    pdir = ROOT / "packs" / pack_id
    manifest = load(pdir / "manifest.yaml")
    mp = manifest["pack"]
    all_ids, storylets, deaths = {}, [], []

    def add_storylets(f, data, expect_pack):
        for s in data.get("storylets") or []:
            sid = s.get("id", "<no-id>")
            if sid in all_ids: err(f, f"id trùng: {sid} (đã có ở {all_ids[sid]})")
            all_ids[sid] = f
            if s.get("pack") != expect_pack:
                err(f, f"{sid}: pack='{s.get('pack')}' — file này phải là '{expect_pack}'")
            storylets.append((f, s))

    for fn in mp["files"]["storylets"]:
        p = pdir / fn
        if not p.exists(): err(fn, "file thiếu"); continue
        try: add_storylets(fn, load(p), pack_id)
        except yaml.YAMLError as e: err(fn, f"YAML hỏng: {e}")
    ch_dir = ROOT / "packs" / "common_human"
    for p in sorted(ch_dir.glob("*.yaml")) if ch_dir.exists() else []:
        try:
            data = load(p)
            add_storylets(p.name, data, "common_human")
            for d in data.get("deaths") or []: deaths.append((p.name, d))
        except yaml.YAMLError as e: err(p.name, f"YAML hỏng: {e}")
    dp = pdir / mp["files"]["deaths"]
    if dp.exists():
        for d in (load(dp).get("deaths") or []): deaths.append((dp.name, d))
    else: err(mp["files"]["deaths"], "file lá tử thiếu")

    # ---------- per-storylet checks ----------
    flag_producers, flag_consumers = defaultdict(set), []
    threads_defined, thread_refs = set(), []
    for f, s in storylets:
        sid = s.get("id", "<no-id>")
        if not s.get("id"): err(f, "storylet thiếu id")
        if s.get("type") not in TYPES: err(f, f"{sid}: type '{s.get('type')}' lạ")
        if s.get("tone") not in TONES: err(f, f"{sid}: tone '{s.get('tone')}' lạ")
        if s.get("weave_level") not in WEAVES: err(f, f"{sid}: weave_level lạ")
        if not s.get("text"): err(f, f"{sid}: thiếu text")
        limit = 170 if s.get("type") == "tale_step" else 95
        if vn_len(s.get("text")) > limit: warn(f, f"{sid}: text dài {vn_len(s.get('text'))} chữ (> ~{limit-15})")
        if s.get("hook") and s["hook"] not in HOOKS: err(f, f"{sid}: hook '{s['hook']}' lạ")
        if s.get("character") and s["character"] not in SOULS and s["character"] not in PLACEHOLDERS:
            err(f, f"{sid}: character '{s['character']}' không có trong SOULS")
        for o in s.get("props") or []:
            if o not in OBJS: err(f, f"{sid}: prop '{o}' lạ")
        w = s.get("weight", 3)
        if not isinstance(w, (int, float)) or not (1 <= w <= 8): warn(f, f"{sid}: weight {w} ngoài 1–8")
        cond = s.get("conditions") or {}
        check_conditions(f, sid, cond, manifest)
        check_effects(f, sid, s.get("effects"), " (storylet)")
        if s.get("thread_id"): thread_refs.append((f, sid, s["thread_id"]))
        for fl in cond.get("flags_required", []) + cond.get("flags_forbidden", []):
            flag_consumers.append((f, sid, fl, min(card_stages(cond) or {0})))
        for e in s.get("effects") or []:
            if isinstance(e, dict) and next(iter(e), None) == "flag" and e.get("value") is not False:
                flag_producers[e["flag"]].add(min(card_stages(cond) or {0}))
        chs = s.get("choices") or []
        if s.get("type") in ("choice", "skill_check", "tale_step"):
            if not (1 <= len(chs) <= 5): err(f, f"{sid}: {len(chs)} lựa chọn (cần 1–5, chuẩn 2–4)")
        for c in chs:
            ctext = c.get("text") or c.get("text_template") or ""
            if not ctext: err(f, f"{sid}: lựa chọn thiếu text")
            if vn_len(ctext) > 14: warn(f, f"{sid}: lựa chọn '{ctext[:30]}…' > 12 chữ")
            if c.get("check"):
                ck = c["check"]
                if ck.get("stat") not in STATS: err(f, f"{sid}: check stat lạ: {ck}")
                if not (8 <= ck.get("difficulty", 0) <= 18): warn(f, f"{sid}: difficulty {ck.get('difficulty')} ngoài 8–18")
                if not (c.get("on_success") or c.get("on_fail")):
                    warn(f, f"{sid}: có check nhưng thiếu on_success/on_fail")
            check_effects(f, sid, c.get("effects"), f" (choice {c.get('id','?')})")
            for br in ("on_success", "on_fail"):
                if c.get(br): check_effects(f, sid, c[br].get("effects"), f" ({br})")
            for src in [c.get("effects") or []] + [c.get(b, {}).get("effects") or [] for b in ("on_success", "on_fail")]:
                for e in src:
                    if isinstance(e, dict):
                        op = next(iter(e), None)
                        if op == "flag" and e.get("value") is not False:
                            flag_producers[e["flag"]].add(min(card_stages(cond) or {0}))
                        if op == "unlock_thread": thread_refs.append((f, sid, e[op]))
                        if op == "branch": thread_refs.append((f, sid, "branch:" + e[op]))
            if c.get("seed", {}).get("flag"):
                flag_producers[c["seed"]["flag"]].add(min(card_stages(cond) or {0}))
            for src in (c, c.get("on_success") or {}, c.get("on_fail") or {}):
                if src.get("leads_to"): thread_refs.append((f, sid, "leads_to:" + src["leads_to"]))
                if src.get("branch"): thread_refs.append((f, sid, "branch:" + src["branch"]))

    # ---------- flags logic ----------
    for f, sid, fl, need_stage in flag_consumers:
        if fl in ENGINE_FLAGS: continue
        if fl not in flag_producers:
            err(f, f"{sid}: flags_required/forbidden '{fl}' không ai SET ở bất kỳ lá nào")
        elif min(flag_producers[fl]) > need_stage:
            warn(f, f"{sid}: flag '{fl}' chỉ được set từ stage {min(flag_producers[fl])} nhưng lá cần từ stage {need_stage}")
    for f, sid, ref in thread_refs:
        tgt = ref.split(":", 1)[-1]
        if ref.startswith(("leads_to:", "branch:")):
            if tgt not in all_ids: err(f, f"{sid}: leads_to/branch '{tgt}' không tồn tại")
        elif tgt not in set(mp["threads"]):
            err(f, f"{sid}: thread_id/unlock_thread '{tgt}' không khai trong manifest")

    # ---------- deaths ----------
    death_stage_cov = defaultdict(int)
    for f, d in deaths:
        did = d.get("id", "<no-id>")
        if did in all_ids: err(f, f"id trùng với storylet: {did}")
        for k in ("stage_range", "lethality", "text", "death_text"):
            if k not in d: err(f, f"death {did}: thiếu {k}")
        if not (0 < d.get("lethality", 0) <= 1): err(f, f"death {did}: lethality phải trong (0,1]")
        for dk, dv in (d.get("origin") or {}).items():   # gate lá tử theo origin (vd sinh nở: sex female)
            dims = manifest["pack"]["origins"]
            if dk not in dims: err(f, f"death {did}: origin dim lạ '{dk}'")
            elif dv not in dims[dk]["values"]: err(f, f"death {did}: origin {dk}='{dv}' lạ")
        for lk, mods in (d.get("modifiers") or {}).items():
            if lk in LIGHTS:
                for st in mods:
                    if st not in LIGHTS[lk]: err(f, f"death {did}: modifier state '{st}' lạ")
            elif lk not in STATS: err(f, f"death {did}: modifier key '{lk}' lạ")
        for c in d.get("choice") or []:
            check_effects(f, did, c.get("effects"), " (death choice)")
            if "lethality" not in c: warn(f, f"death {did}: choice thiếu lethality riêng")
        if "stage_range" in d:
            a, b = d["stage_range"]
            for st in range(a, min(b, 10) + 1): death_stage_cov[st] += 1
    for st in STAGES:
        if death_stage_cov[st] < 2: err("deaths", f"stage {st}: chỉ {death_stage_cov[st]} lá tử (cần ≥2)")

    # ---------- coverage ----------
    cov = manifest["pack"]["coverage"]
    per_stage, per_stage_choice = defaultdict(list), defaultdict(int)
    hook_count, origin_child = defaultdict(int), defaultdict(int)
    cross = defaultdict(int)
    for f, s in storylets:
        cond = s.get("conditions") or {}
        sts = card_stages(cond)
        for st in sts:
            per_stage[st].append(s["id"])
            if s.get("type") in ("choice", "skill_check"): per_stage_choice[st] += 1
        if s.get("hook"): hook_count[s["hook"]] += 1
        if "origin" in cond and sts & {0, 1, 2}:
            for dk, dv in cond["origin"].items():
                for x in (dv if isinstance(dv, list) else [dv]): origin_child[(dk, x)] += 1
        if "cross_life" in cond: cross[cond["cross_life"]["has_unsettled_debt"]] += 1
    for st in STAGES:
        n = len(per_stage[st])
        if n < cov["min_cards_per_stage"]:
            err("coverage", f"stage {st}: {n} lá (< {cov['min_cards_per_stage']})")
        if per_stage_choice[st] < cov["min_choice_cards_per_stage"]:
            err("coverage", f"stage {st}: {per_stage_choice[st]} lá choice (< {cov['min_choice_cards_per_stage']})")
    for h in cov["core_hooks"]:
        if hook_count[h] < cov["min_cards_per_hook"]:
            err("coverage", f"hook '{h}': {hook_count[h]} lá (< {cov['min_cards_per_hook']})")
    for dk, dim in mp["origins"].items():
        for v in dim["values"]:
            if origin_child[(dk, v)] < cov["origin_childhood_cards"]:
                err("coverage", f"origin {dk}={v}: {origin_child[(dk, v)]} lá tuổi thơ (< {cov['origin_childhood_cards']})")
    for d in cov["cross_life_hooks"]:
        if cross[d] < 1: err("coverage", f"cross_life '{d}': 0 lá")

    # ---------- threads ----------
    tale_steps = {s["id"] for _, s in storylets if s.get("type") == "tale_step"}
    for t in mp["threads"]:
        steps = [s for _, s in storylets if s.get("thread_id") == t]
        if not steps: err("threads", f"thread '{t}' khai trong manifest nhưng không có storylet nào")
        elif not any(s.get("payoff", {}).get("tale_title") for s in steps):
            err("threads", f"thread '{t}' không có bước nào mang payoff.tale_title")

    print(f"Storylets: {len(storylets)} | Deaths: {len(deaths)} | Stage coverage: " +
          ", ".join(f"{st}:{len(per_stage[st])}" for st in sorted(STAGES)))
    for w in WARNINGS: print("WARN ", w)
    for e in ERRORS: print("ERROR", e)
    print(f"\n{len(ERRORS)} error, {len(WARNINGS)} warning")
    return 1 if ERRORS else 0

if __name__ == "__main__":
    pack = sys.argv[sys.argv.index("--pack") + 1] if "--pack" in sys.argv else "farmer"
    sys.exit(main(pack))
