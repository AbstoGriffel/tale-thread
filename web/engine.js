/* Tale Thread — engine.js
 * Port từ engine/simulate.py (doc 05 §10) sang JS, chạy interactive trong browser.
 * Load content YAML thật qua js-yaml. Không chứa content.
 */
"use strict";

const CONTENT_BASE = new URLSearchParams(location.search).get("content") || "../content";

async function loadYaml(path) {
  const r = await fetch(`${CONTENT_BASE}/${path}`);
  if (!r.ok) throw new Error(`Không tải được ${path} (HTTP ${r.status})`);
  return jsyaml.load(await r.text());
}

async function loadAll(pack = "farmer") {
  const cfg = await loadYaml("core/config.yaml");
  const soulsDoc = await loadYaml("core/souls.yaml");
  const mp = (await loadYaml(`packs/${pack}/manifest.yaml`)).pack;
  const storylets = [], deaths = [];
  for (const fn of mp.files.storylets)
    storylets.push(...(((await loadYaml(`packs/${pack}/${fn}`)) || {}).storylets || []));
  deaths.push(...(((await loadYaml(`packs/${pack}/${mp.files.deaths}`)) || {}).deaths || []));
  for (const fn of ["deaths.yaml", "storylets.yaml"]) {
    const d = (await loadYaml(`packs/common_human/${fn}`)) || {};
    storylets.push(...(d.storylets || []));
    deaths.push(...(d.deaths || []));
  }
  const stages = {};
  for (const [k, v] of Object.entries(cfg.stages)) stages[parseInt(k)] = v;
  return { cfg, stages, souls: soulsDoc.souls, mp, storylets, deaths };
}

/* ---------- helpers ---------- */
const rnd = () => Math.random();
const randInt = (a, b) => a + Math.floor(rnd() * (b - a + 1)); // inclusive
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

function weighted(items, key) {
  key = key || ((x) => x.weight ?? 3);
  const tot = items.reduce((s, i) => s + key(i), 0);
  let r = rnd() * tot;
  for (const i of items) { r -= key(i); if (r <= 0) return i; }
  return items[items.length - 1];
}

function lifeStageOf(cfg, age) {
  for (const [name, [a, b]] of Object.entries(cfg.life_stage))
    if (a <= age && age <= b) return name;
  return "twilight";
}

const choiceText = (c) => c.text || c.text_template || "";

/* ---------- Life ---------- */
class Life {
  constructor(D, ledger, karma, lifeNo) {
    const { cfg, mp, souls } = D;
    this.D = D; this.cfg = cfg;
    this.ledger = ledger; this.karma = karma; this.lifeNo = lifeNo;
    this.origin = {};
    for (const [k, v] of Object.entries(mp.origins)) this.origin[k] = pick(v.values);
    const ss = mp.start_state;
    this.lights = { ...ss.base };
    this.stats = { ...(ss.stats || Object.fromEntries(cfg.stats.names.map((s) => [s, 5]))) };
    this.flags = new Set();
    for (const [pat, st] of Object.entries(ss.by_origin || {})) {
      const kv = pat.replace(/[{}]/g, "").split(":");
      if (this.origin[kv[0].trim()] === kv[1].trim())
        (st.flags || []).forEach((f) => this.flags.add(f));
    }
    this.marital = "single";
    this.lifeKarma = 0;
    this.traits = new Set(); this.items = new Set(); this.tales = [];
    this.drawn = new Set(); this.pinned = [];
    this.affection = {}; this.met = new Set();
    this.dead = false; this.deathCause = null; this.deathCard = null; this.age = 0;
    this.beats = 0; this.decisions = 0;
    this.strong = [];      // [soul, "harmed"|"helped"]
    this.karmaLog = [];    // {age, delta, desc} — Sổ Nghiệp
    this.stageIdx = 0;
    // tên soul cố định trong kiếp
    this.soulNames = {};
    this.soulPool = Object.fromEntries(souls.map((s) => [s.soul_id, s]));
  }

  soulName(id) {
    if (!id) return "";
    if (!this.soulNames[id]) {
      const s = this.soulPool[id];
      this.soulNames[id] = s ? pick(s.name_pool) : id;
    }
    return this.soulNames[id];
  }

  aff(s) { return this.affection[s] ?? this.cfg.bonds.affection_neutral; }

  band() {
    const lk = this.cfg.life_karma;
    return this.lifeKarma >= lk.band_good ? "good"
      : this.lifeKarma <= lk.band_evil ? "evil" : "neutral";
  }

  lightShift(name, d) {
    const states = this.cfg.lights.human[name].states;
    const i = Math.max(0, Math.min(states.length - 1, states.indexOf(this.lights[name]) + d));
    this.lights[name] = states[i];
  }

  unsettled(direction) {
    return Object.entries(this.ledger)
      .filter(([, ds]) => ds.some((d) => !d.settled && d.direction === direction))
      .map(([s]) => s);
  }

  apply(effs, soulCtx, desc) {
    const changes = [];
    for (const e of effs || []) {
      const op = Object.keys(e)[0], v = e[op];
      if (op === "stat") {
        this.stats[v] = Math.max(0, Math.min(this.cfg.stats.max, this.stats[v] + e.delta));
        changes.push({ kind: "stat", stat: v, delta: e.delta });
      } else if (op === "light") {
        this.lightShift(v, e.delta);
        changes.push({ kind: "light", light: v, delta: e.delta });
      } else if (op === "set" && v === "marital") {
        this.marital = e.value;
      } else if (op === "flag") {
        e.value === false ? this.flags.delete(v) : this.flags.add(v);
      } else if (op === "life_karma") {
        this.lifeKarma += v;
        this.karmaLog.push({ age: this.age, delta: v, desc: desc || "" });
        changes.push({ kind: "karma", delta: v });
        if (Math.abs(v) >= 5 && soulCtx)
          this.strong.push([soulCtx, v < 0 ? "harmed" : "helped"]);
      } else if (op === "affection") {
        const s = (v === "{soul}" || v === "{creditor}") ? soulCtx : v;
        if (s) {
          this.affection[s] = this.aff(s) + e.delta; this.met.add(s);
          if (e.delta <= -2) this.strong.push([s, "harmed"]);
          else if (e.delta >= 3) this.strong.push([s, "helped"]);
          changes.push({ kind: "affection", soul: s, delta: e.delta });
        }
      } else if (op === "settle_debt") {
        const s = (v === "{soul}" || v === "{creditor}") ? soulCtx : v;
        (this.ledger[s] || []).forEach((d) => (d.settled = true, d.settled_life = this.lifeNo));
      } else if (op === "escalate_debt") {
        const s = (v === "{soul}" || v === "{creditor}") ? soulCtx : v;
        (this.ledger[s] || []).forEach((d) => (d.escalated = true));
      } else if (op === "reward_trait") {
        this.traits.add(v); changes.push({ kind: "trait", id: v });
      } else if (op === "gain_item") {
        this.items.add(v); changes.push({ kind: "item", id: v, gain: true });
      } else if (op === "lose_item") {
        this.items.delete(v);
      }
    }
    return changes;
  }

  condOk(s, hookNow) {
    const c = s.conditions || {};
    if (s.hook && s.hook !== hookNow) return false;
    if (s.one_time && this.drawn.has(s.id)) return false;
    if (c.age_range && !(c.age_range[0] <= this.age && this.age <= c.age_range[1])) return false;
    if (c.stage_range && !(c.stage_range[0] <= this.stageIdx && this.stageIdx <= c.stage_range[1])) return false;
    if (c.life_stage) {
      const ls = Array.isArray(c.life_stage) ? c.life_stage : [c.life_stage];
      if (!ls.includes(lifeStageOf(this.cfg, this.age))) return false;
    }
    if (c.origin)
      for (const [k, v] of Object.entries(c.origin)) {
        const vals = Array.isArray(v) ? v : [v];
        if (!vals.includes(this.origin[k])) return false;
      }
    const curMap = { marital: this.marital, wealth: this.lights.wealth,
                     health: this.lights.health, life_karma_band: this.band() };
    for (const [key, cur] of Object.entries(curMap))
      if (key in c) {
        const vals = Array.isArray(c[key]) ? c[key] : [c[key]];
        if (!vals.includes(cur)) return false;
      }
    if ((c.flags_required || []).some((f) => !this.flags.has(f))) return false;
    if ((c.flags_forbidden || []).some((f) => this.flags.has(f))) return false;
    if (c.requires_trait && !this.traits.has(c.requires_trait)) return false;
    if (c.requires_title) return false; // chưa có loadout
    if (c.cross_life) {
      if (!this.unsettled(c.cross_life.has_unsettled_debt).length) return false;
    }
    return true;
  }
}

/* ---------- vòng chơi một kiếp (interactive qua ui adapter) ----------
 * ui = {
 *   stageStart(st, ages, hookVN), passiveCard(card, ctx), promptChoice(card, ctx, opts) -> i,
 *   choiceResult(...), deathScene(d) / promptDeathChoice(d, opts) -> i, deathOutcome(...),
 * }
 */
async function playLife(D, L, ui, pityChildDeath) {
  const { cfg, stages, storylets, deaths } = D;
  let karmicStage =
    (L.unsettled("i_owe").length || L.unsettled("owed_to_me").length) ? randInt(2, 5) : -1;

  for (const st of Object.keys(stages).map(Number).sort((a, b) => a - b)) {
    if (L.dead) break;
    L.stageIdx = st;
    const scfg = stages[st];
    const [lo, hi] = scfg.ages;
    let hookNow = null;
    if (rnd() < cfg.hooks.fire_chance_per_stage) {
      const cands = Object.entries(cfg.hooks.allowed_stages)
        .filter(([, ss]) => ss.includes(st)).map(([h]) => h);
      if (cands.length) hookNow = pick(cands);
    }
    await ui.stageStart(st, [lo, hi], hookNow);
    const beats = scfg.beats;
    const hookBeat = hookNow ? Math.floor(rnd() * beats) : -1;

    for (let b = 0; b < beats; b++) {
      if (L.dead) break;
      L.age = Math.min(111, lo + Math.round(((hi - lo) * (b + 1)) / (beats + 1)));
      L.beats++;

      // --- death roll ---
      let eff = scfg.death_rate * (1 - cfg.death.fortune_k * L.stats.fortune);
      eff = Math.max(cfg.death.rate_floor, eff);
      const pitySkip = cfg.death.pity_no_child_death_twice && pityChildDeath && L.age <= 10;
      if (!pitySkip && rnd() < eff) {
        const pool = deaths.filter((d) =>
          d.stage_range[0] <= st && st <= d.stage_range[1] &&
          Object.entries(d.origin || {}).every(([k, v]) => L.origin[k] === v));
        if (pool.length) {
          const d = weighted(pool, (x) => x.draw_weight ?? 3);
          let leth = d.lethality;
          for (const [mk, mods] of Object.entries(d.modifiers || {})) {
            if (mk in cfg.lights.human) leth += mods[L.lights[mk]] || 0;
            else if (mk in L.stats) leth += (mods.per_point || 0) * L.stats[mk];
          }
          let took = null;
          if (d.choice && d.choice.length) {
            const i = await ui.promptDeathChoice(L, d);
            if (i >= 0) {
              took = d.choice[i];
              L.apply(took.effects, null, choiceText(took));
              leth = took.lethality ?? leth;
            }
          } else {
            await ui.deathScene(L, d);
          }
          leth = Math.max(0.02, Math.min(0.98, leth));
          if (rnd() < leth) {
            L.dead = true; L.deathCause = d.id; L.deathCard = d;
            await ui.deathOutcome(L, d, true, took);
          } else {
            await ui.deathOutcome(L, d, false, took);
          }
          continue;
        }
      }

      // --- lá thường: pinned → karmic → hook/pool ---
      let card = null;
      L.pinned = L.pinned.filter((p) => !L.drawn.has(p));
      for (const pid of [...L.pinned]) {
        const cand = storylets.find((s) => s.id === pid);
        if (cand && L.condOk(cand, hookNow)) {
          card = cand; L.pinned.splice(L.pinned.indexOf(pid), 1); break;
        }
      }
      if (!card && st === karmicStage) {
        const pool = storylets.filter((s) => (s.conditions || {}).cross_life && L.condOk(s, null));
        if (pool.length) { card = weighted(pool); karmicStage = -1; }
      }
      if (!card) {
        const wantHook = b === hookBeat ? hookNow : null;
        let pool = storylets.filter((s) => L.condOk(s, wantHook) && !!s.hook === !!wantHook);
        if (!pool.length) pool = storylets.filter((s) => L.condOk(s, null) && !s.hook);
        if (!pool.length) { await ui.starve(L, st); continue; }
        const fresh = pool.filter((s) => !L.drawn.has(s.id));
        card = weighted(fresh.length ? fresh : pool);
      }
      L.drawn.add(card.id);

      let soul = card.character;
      if (soul === "{creditor}") {
        const cands = [...L.unsettled("i_owe"), ...L.unsettled("owed_to_me")];
        soul = cands.length ? pick(cands) : null;
      }
      if (soul) L.met.add(soul);
      const ctx = { soul, name: L.soulName(soul) };

      const chs = card.choices || [];
      if (chs.length) {
        // lấp slot động
        const opts = [];
        for (const c of chs) {
          if (c.kind === "slot" || "slot" in c) {
            const cands = [...L.met].filter((s) => L.aff(s) >= 6).slice(0, c.take ?? 2);
            for (const s of cands) opts.push({ c, soul: s });
          } else opts.push({ c, soul });
        }
        if (!opts.length) continue; // slot rỗng → beat trôi (giống sim)
        const i = await ui.promptChoice(L, card, ctx, opts);
        const { c, soul: csoul } = opts[i];
        const cname = L.soulName(csoul);
        L.decisions++;
        let br = {}, checkInfo = null;
        if (c.check) {
          const roll = randInt(1, 10);
          const ok = L.stats[c.check.stat] + roll >= c.check.difficulty;
          checkInfo = { stat: c.check.stat, value: L.stats[c.check.stat],
                        roll, difficulty: c.check.difficulty, ok };
          br = (ok ? c.on_success : c.on_fail) || {};
          var changes = L.apply(br.effects, csoul, choiceText(c).replace("{name}", cname));
        } else {
          var changes = L.apply(c.effects, csoul, choiceText(c).replace("{name}", cname));
        }
        if (c.seed && c.seed.flag) L.flags.add(c.seed.flag);
        for (const src of [c, br]) {
          if (src.branch) L.pinned.unshift(src.branch);
          if (src.leads_to) L.pinned.push(src.leads_to);
        }
        for (const e of [...(c.effects || []), ...(br.effects || [])])
          if (Object.keys(e)[0] === "branch") L.pinned.unshift(e.branch);
        const resultText = (br.result_text || c.result_text || "").replace(/\{name\}/g, cname);
        await ui.choiceResult(L, card, ctx, c, cname, checkInfo, resultText, changes);
      } else {
        const changes = L.apply(card.effects, soul, card.id);
        await ui.passiveCard(L, card, ctx, changes);
      }
      if (card.payoff && card.payoff.tale_title) {
        L.tales.push(card.payoff.tale_title);
        await ui.taleEcho(L, card.payoff.tale_title);
      }
    }
  }
  if (!L.dead) {
    L.dead = true; L.deathCause = "heaven_calls_111"; L.age = 111;
    await ui.heavenCalls(L);
  }
  return L;
}

/* ---------- Diêm Vương ---------- */
function judge(D, L, karma) {
  const w = D.cfg.life_score_weights;
  const parts = [];
  parts.push({ label: `Thọ ${L.age} năm`, pts: L.age * w.longevity_per_year });
  if (L.tales.length)
    parts.push({ label: `Truyện vọng bóng ×${L.tales.length}`, pts: L.tales.length * w.tale_each });
  parts.push({ label: "Của cải", pts: w.wealth_peak[L.lights.wealth] });
  if (L.flags.has("village_respect")) parts.push({ label: "Tiếng thơm trong làng", pts: w.fame_each });
  if (L.flags.has("has_children")) parts.push({ label: "Con cháu nối dõi", pts: w.offspring_each });
  const settled = Object.values(L.ledger).flat().filter((d) => d.settled && d.settled_life === L.lifeNo).length;
  if (settled) parts.push({ label: `Duyên đã gỡ ×${settled}`, pts: settled * w.bond_settled_each });
  const score = parts.reduce((s, p) => s + p.pts, 0);
  const band = L.band();
  let nk = karma;
  if (band === "evil") nk = Math.max(D.cfg.karma.min, karma - 1);
  else if (band === "good") nk = Math.min(D.cfg.karma.max, karma + 1);
  else nk = karma + (karma < 5 ? 1 : karma > 5 ? -1 : 0);
  return { score, parts, band, newKarma: nk };
}

function carryLedger(L) {
  const led = {};
  for (const [s, ds] of Object.entries(L.ledger)) {
    const keep = ds.filter((d) => !d.settled);
    if (keep.length) led[s] = keep;
  }
  for (const [s, kind] of L.strong) {
    if (!s) continue;
    (led[s] = led[s] || []).push({
      kind, direction: kind === "harmed" ? "i_owe" : "owed_to_me", settled: false,
    });
  }
  return led;
}
