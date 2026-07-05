/* Tale Thread — ui.js : giao diện "trang truyện cuộn" (option 1) */
"use strict";

/* ---------- nhãn tiếng Việt ---------- */
const VN = {
  hooks: { famine: "nạn đói", war_draft: "bắt lính", epidemic: "dịch bệnh",
           flood: "nước lụt", tet_festival: "Tết đến", tax_collector: "sưu thuế" },
  sex: { male: "con trai", female: "con gái" },
  birth_order: { eldest: "con trưởng", middle: "con giữa", youngest: "con út" },
  stats: { strength: "Thể lực", intellect: "Trí tuệ", charm: "Duyên", fortune: "Phúc" },
  lightName: { health: "Thân", wealth: "Của" },
  band: { good: "THIỆN", neutral: "TRUNG", evil: "ÁC" },
  karmaTier: (k) => k >= 9 ? "Phúc" : k >= 7 ? "Thiện" : k >= 5 ? "Trung"
    : k >= 4 ? "Ác nhẹ" : k >= 2 ? "Đọa" : "Ma đạo",
};

const DV_QUOTES = {
  good: [
    "«Sổ này Ta chép mà nhẹ tay. Kiếp sau, con cứ thế mà đi.»",
    "«Người dưới trần nhớ con lâu hơn con tưởng. Đó là thứ vàng không cân được.»",
  ],
  neutral: [
    "«Một kiếp tròn vai. Không nợ ai, cũng chưa để lại gì. Con muốn gì hơn ở kiếp sau?»",
    "«Sống thế cũng là sống. Nhưng Ta chờ xem con dám chọn cái gì.»",
  ],
  evil: [
    "«Con cân được bao nhiêu của, Ta cân được bấy nhiêu nghiệp. Xuống dưới mà trả dần.»",
    "«Đừng trách Ta nặng tay. Sổ này chính tay con viết từng dòng.»",
  ],
  young: "«Về sớm vậy con? Thôi, dương gian bạc, âm ti giữ chỗ. Đi kiếp khác.»",
  longevity: "«Một trăm mười một năm, hưởng trọn kiếp người. Trần gian mấy ai được thế.»",
};

/* ---------- meta (localStorage) ---------- */
const META_KEY = "tale-thread-meta-v1";
function loadMeta(cfg) {
  try {
    const m = JSON.parse(localStorage.getItem(META_KEY));
    if (m && typeof m.karma === "number") return m;
  } catch (e) {}
  return { karma: cfg.karma.start, ledger: {}, lifeNo: 0, diedChildLast: false,
           tales: [], deathsSeen: [], bestScore: 0 };
}
function saveMeta(m) { localStorage.setItem(META_KEY, JSON.stringify(m)); }

/* ---------- DOM helpers ---------- */
const $ = (s) => document.querySelector(s);
const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

let FAST = false; // giữ nút "nhanh" để test
const AUTO = new URLSearchParams(location.search).get("auto") === "1"; // ?auto=1: tự chơi (soak test)
if (AUTO) FAST = true;
const autoPick = (box) => {
  if (!AUTO) return;
  setTimeout(() => {
    const btns = box.querySelectorAll("button");
    if (btns.length) btns[Math.floor(Math.random() * btns.length)].click();
  }, 60);
};
const beatPause = async (ms) => { if (!FAST) await sleep(ms); };

function addToLog(node) {
  const log = $("#log");
  log.appendChild(node);
  node.scrollIntoView({ behavior: FAST ? "auto" : "smooth", block: "end" });
  return node;
}

function chips(changes) {
  const out = [];
  for (const ch of changes || []) {
    if (ch.kind === "stat") out.push(`${VN.stats[ch.stat]} ${ch.delta > 0 ? "+" : ""}${ch.delta}`);
    else if (ch.kind === "karma") out.push(`nghiệp ${ch.delta > 0 ? "+" : ""}${ch.delta}`);
    else if (ch.kind === "trait") out.push(`ấn ký: ${ch.id}`);
    else if (ch.kind === "item" && ch.gain) out.push(`vật: ${ch.id}`);
  }
  return out.length ? `<span class="chips">${out.map((c) => `<i>${esc(c)}</i>`).join("")}</span>` : "";
}

/* ---------- panels ---------- */
function renderPanels(L, meta, cfg) {
  const lightsCfg = cfg.lights.human;
  const stateIdx = (name) => lightsCfg[name].states.indexOf(L.lights[name]);
  const disp = (name) => lightsCfg[name].display[stateIdx(name)];
  const showWealth = L.stageIdx >= (lightsCfg.wealth.reveal_at_stage ?? 0);
  const lightHtml = (name, icon) => {
    const i = stateIdx(name);
    return `<div class="light l${i}"><span class="ic">${icon}</span>
      <b>${VN.lightName[name]}</b><span>${esc(disp(name))}</span></div>`;
  };
  $("#p-char").innerHTML = `
    <div class="pv">Kiếp thứ <b>${meta.lifeNo}</b> — nhà nông</div>
    <div class="pv">${VN.sex[L.origin.sex]}, ${VN.birth_order[L.origin.birth_order]}</div>
    <div class="pv age">Tuổi <b>${L.age}</b></div>`;
  $("#p-lights").innerHTML =
    lightHtml("health", "❁") + (showWealth ? lightHtml("wealth", "✦") : "");
  const lk = L.lifeKarma;
  $("#p-karma").innerHTML = `
    <div class="pv">Cân thiện–ác kiếp này: <b class="${lk > 0 ? "kg" : lk < 0 ? "ke" : ""}">${lk > 0 ? "+" : ""}${lk}</b></div>
    <div class="pv">Nghiệp luân hồi: <b>${meta.karma}/10</b> <i>(${VN.karmaTier(meta.karma)})</i></div>
    <div class="pv">Truyện đã vọng bóng: <b>${meta.tales.length}</b></div>`;
  // top bar mobile
  $("#bar-info").innerHTML =
    `<span>Tuổi <b>${L.age}</b></span><span>❁ ${esc(disp("health"))}</span>` +
    (showWealth ? `<span>✦ ${esc(disp("wealth"))}</span>` : "") +
    `<span class="${lk > 0 ? "kg" : lk < 0 ? "ke" : ""}">☯ ${lk > 0 ? "+" : ""}${lk}</span>`;
}

/* ---------- UI adapter cho engine ---------- */
function makeUiAdapter(L, meta, cfg) {
  const refresh = () => renderPanels(L, meta, cfg);
  return {
    async stageStart(st, [lo, hi], hook) {
      refresh();
      addToLog(el("div", "stage-head",
        `<span>— tuổi ${lo} tới ${hi} —</span>` +
        (hook ? `<span class="hook">thời thế: ${VN.hooks[hook] || hook}</span>` : "")));
      await beatPause(500);
    },

    async passiveCard(L, card, ctx, changes) {
      addToLog(el("div", "beat passive",
        `<p>${esc(card.text)}</p>${chips(changes)}`));
      refresh();
      await beatPause(1050);
    },

    async promptChoice(L, card, ctx, opts) {
      const node = addToLog(el("div", "beat decision", `<p>${esc(card.text)}</p>`));
      const box = el("div", "choices");
      node.appendChild(box);
      refresh();
      return new Promise((resolve) => {
        opts.forEach((o, i) => {
          const label = choiceText(o.c).replace(/\{name\}/g, L.soulName(o.soul));
          const btn = el("button", "choice", esc(label));
          btn.onclick = () => { box.remove(); node.classList.add("chosen");
            node.appendChild(el("div", "picked", `▸ ${esc(label)}`)); resolve(i); };
          box.appendChild(btn);
        });
        node.scrollIntoView({ behavior: "smooth", block: "end" });
        autoPick(box);
      });
    },

    async choiceResult(L, card, ctx, c, cname, check, resultText, changes) {
      let html = "";
      if (check)
        html += `<div class="check ${check.ok ? "ok" : "fail"}">${VN.stats[check.stat]} ${check.value} + xúc xắc ${check.roll} = ${check.value + check.roll} / cần ${check.difficulty} — <b>${check.ok ? "thành" : "hỏng"}</b></div>`;
      if (resultText) html += `<p>${esc(resultText)}</p>`;
      html += chips(changes);
      if (html) addToLog(el("div", "beat result", html));
      refresh();
      await beatPause(900);
    },

    async deathScene(L, d) {
      addToLog(el("div", "beat death-card", `<p>${esc(d.text)}</p>`));
      refresh();
      await beatPause(1400);
    },

    async promptDeathChoice(L, d) {
      const node = addToLog(el("div", "beat death-card", `<p>${esc(d.text)}</p>`));
      const box = el("div", "choices");
      node.appendChild(box);
      refresh();
      return new Promise((resolve) => {
        d.choice.forEach((c, i) => {
          const btn = el("button", "choice", esc(choiceText(c)));
          btn.onclick = () => { box.remove();
            node.appendChild(el("div", "picked", `▸ ${esc(choiceText(c))}`)); resolve(i); };
          box.appendChild(btn);
        });
        const btn = el("button", "choice fate", "Phó mặc số trời");
        btn.onclick = () => { box.remove();
          node.appendChild(el("div", "picked", "▸ Phó mặc số trời")); resolve(-1); };
        box.appendChild(btn);
        node.scrollIntoView({ behavior: "smooth", block: "end" });
        autoPick(box);
      });
    },

    async deathOutcome(L, d, died, took) {
      if (died) {
        addToLog(el("div", "beat death-final", `<p>${esc(d.death_text || "")}</p>
          <div class="rip">— tuổi ${L.age}, dứt một kiếp —</div>`));
        await beatPause(1800);
      } else {
        const lucky = L.stats.fortune >= 8 ? `<span class="chips"><i>May nhờ Phúc dày</i></span>` : "";
        addToLog(el("div", "beat death-survive", `<p>${esc(d.survive_text || "")}</p>${lucky}`));
        await beatPause(1100);
      }
      refresh();
    },

    async taleEcho(L, title) {
      addToLog(el("div", "beat tale", `📖 Đời này đã vọng bóng một truyện: <b>«${esc(title)}»</b>`));
      await beatPause(1100);
    },

    async heavenCalls(L) {
      addToLog(el("div", "beat death-final",
        `<p>Một trăm mười một tuổi, con cháu đầy nhà. Đêm ấy trời trở gió nhẹ, người nằm xuống như ngủ một giấc dài.</p>
         <div class="rip">— trời gọi, hưởng trọn kiếp người —</div>`));
      await beatPause(1800);
    },

    async starve(L, st) {
      addToLog(el("div", "beat passive starve",
        `<p><i>(pool cạn lá ở stage ${st} — content starvation, cần thêm lá)</i></p>`));
      await beatPause(300);
    },
  };
}

/* ---------- màn Diêm Vương ---------- */
async function diemVuongScreen(D, L, meta, verdict, oldKarma) {
  const ov = $("#overlay");
  ov.innerHTML = "";
  ov.classList.add("show");
  const wrap = el("div", "dv");
  ov.appendChild(wrap);
  const put = async (node, ms = 700) => { wrap.appendChild(node);
    node.scrollIntoView({ behavior: "smooth", block: "end" }); await beatPause(ms); return node; };

  await put(el("div", "dv-title", "ĐIỆN DIÊM VƯƠNG"), 900);
  const deadLine = L.deathCause === "heaven_calls_111"
    ? `Thọ ${L.age} tuổi — trời gọi.`
    : `Mất năm ${L.age} tuổi — ${esc((L.deathCard && L.deathCard.death_text) ? L.deathCause.replace(/_/g, " ") : L.deathCause.replace(/_/g, " "))}.`;
  await put(el("div", "dv-sub", `${VN.sex[L.origin.sex]}, ${VN.birth_order[L.origin.birth_order]} nhà nông. ${deadLine}`), 900);

  // 1. Sổ Nghiệp
  await put(el("h3", null, "Sổ Nghiệp"), 500);
  if (!L.karmaLog.length) await put(el("div", "dv-line", "<i>Không một dòng nào đáng chép.</i>"), 500);
  for (const k of L.karmaLog.slice(0, 12))
    await put(el("div", `dv-line ${k.delta < 0 ? "ke" : "kg"}`,
      `Năm ${k.age} tuổi — ${esc(k.desc || "một việc đã làm")} <b>${k.delta > 0 ? "+" : ""}${k.delta}</b>`), 380);
  const band = verdict.band;
  await put(el("div", "dv-band", `Xu hướng kiếp này: <b class="${band === "evil" ? "ke" : band === "good" ? "kg" : ""}">${VN.band[band]}</b> (${L.lifeKarma > 0 ? "+" : ""}${L.lifeKarma})`), 800);

  // 2. Điểm Cuộc Đời — cộng dồn
  await put(el("h3", null, "Điểm Cuộc Đời"), 500);
  let acc = 0;
  const accNode = await put(el("div", "dv-score", "0"), 200);
  for (const p of verdict.parts) {
    acc += p.pts;
    await put(el("div", "dv-line", `${esc(p.label)} <b>+${p.pts}</b>`), 420);
    accNode.textContent = acc.toLocaleString("vi-VN");
  }
  accNode.classList.add("final");

  // 3. Diêm Vương phán
  let quote;
  if (L.deathCause === "heaven_calls_111") quote = DV_QUOTES.longevity;
  else if (L.age <= 12) quote = DV_QUOTES.young;
  else quote = DV_QUOTES[band][Math.floor(Math.random() * DV_QUOTES[band].length)];
  await put(el("div", "dv-quote", esc(quote)), 1100);

  // 4. Sổ Truyện
  if (L.tales.length) {
    await put(el("h3", null, "Sổ Truyện"), 500);
    for (const t of L.tales)
      await put(el("div", "dv-line tale", `Kiếp này con đã vọng bóng: <b>«${esc(t)}»</b>`), 500);
  }

  // 5. Nhân duyên
  const settled = Object.entries(L.ledger)
    .filter(([, ds]) => ds.some((d) => d.settled && d.settled_life === L.lifeNo));
  const strongMap = new Map();
  for (const [s, kind] of L.strong) if (s) strongMap.set(s, kind);
  if (settled.length || strongMap.size) {
    await put(el("h3", null, "Sổ Nhân Duyên"), 500);
    for (const [s] of settled)
      await put(el("div", "dv-line kg", `Với <b>${esc(L.soulName(s))}</b> — nợ cũ, kiếp này đã cắt.`), 550);
    for (const [s, kind] of strongMap) {
      if (settled.some(([x]) => x === s)) continue;
      await put(el("div", `dv-line ${kind === "harmed" ? "ke" : "kg"}`,
        kind === "harmed"
          ? `Với <b>${esc(L.soulName(s))}</b> — con đã gieo một mối oán. Nợ này theo sang kiếp sau.`
          : `Với <b>${esc(L.soulName(s))}</b> — con đã gieo một mối ân. Duyên này theo sang kiếp sau.`), 550);
    }
  }

  // 6. chốt karma
  await put(el("div", "dv-karma",
    `Nghiệp luân hồi: <b>${oldKarma}</b> → <b>${verdict.newKarma}</b> <i>(${VN.karmaTier(verdict.newKarma)})</i>`), 900);

  const btn = el("button", "btn-rebirth", "ĐẦU THAI KIẾP MỚI");
  await put(btn, 0);
  if (AUTO) setTimeout(() => btn.click(), 150);
  return new Promise((res) => (btn.onclick = () => { ov.classList.remove("show"); res(); }));
}

/* ---------- profile modal ---------- */
function showProfile(L, meta) {
  const ov = $("#modal");
  const stats = Object.entries(L.stats).map(([k, v]) =>
    `<div class="st"><span>${VN.stats[k]}</span><div class="bar"><i style="width:${(v / 15) * 100}%"></i></div><b>${v}</b></div>`).join("");
  const affs = [...L.met].map((s) =>
    `<div class="pv">${esc(L.soulName(s))}: ${L.aff(s)}</div>`).join("") || "<i>chưa gặp ai</i>";
  ov.innerHTML = `<div class="modal-box">
    <h3>Căn cơ</h3>${stats}
    <h3>Người đã gặp</h3>${affs}
    <h3>Bộ sưu tập</h3>
    <div class="pv">Truyện: ${meta.tales.map((t) => `«${esc(t)}»`).join(", ") || "—"}</div>
    <div class="pv">Bách Kiểu Tử: ${meta.deathsSeen.length} kiểu</div>
    <button id="modal-close" class="choice">Đóng</button></div>`;
  ov.classList.add("show");
  $("#modal-close").onclick = () => ov.classList.remove("show");
}

/* ---------- start screen + vòng meta ---------- */
async function main() {
  let D;
  try {
    D = await loadAll("farmer");
  } catch (e) {
    $("#start-body").innerHTML = `<p class="err">Không tải được content: ${esc(e.message)}.<br>
      Cần chạy qua HTTP server từ thư mục gốc repo (vd <code>npx serve</code> hoặc <code>python -m http.server</code>) để web/ đọc được ../content.</p>`;
    return;
  }
  const meta = loadMeta(D.cfg);

  const startScreen = () => {
    $("#start").classList.add("show");
    $("#start-body").innerHTML = `
      <div class="pv">Nghiệp luân hồi: <b>${meta.karma}/10</b> <i>(${VN.karmaTier(meta.karma)})</i></div>
      <div class="pv">Đã sống <b>${meta.lifeNo}</b> kiếp · Truyện: <b>${meta.tales.length}</b> · Bách Kiểu Tử: <b>${meta.deathsSeen.length}</b> · Điểm cao nhất: <b>${meta.bestScore.toLocaleString("vi-VN")}</b></div>
      ${Object.keys(meta.ledger).length ? `<div class="pv debt">Sổ nhân duyên còn ${Object.keys(meta.ledger).length} mối chưa gỡ…</div>` : ""}`;
  };

  $("#btn-start").onclick = async () => {
    $("#start").classList.remove("show");
    await runLife();
  };
  $("#btn-reset").onclick = () => {
    if (confirm("Xóa toàn bộ luân hồi (karma, sưu tập, nhân duyên)?")) {
      localStorage.removeItem(META_KEY); location.reload();
    }
  };
  $("#btn-profile").onclick = () => currentLife && showProfile(currentLife, meta);
  $("#btn-fast").onclick = (e) => { FAST = !FAST; e.target.classList.toggle("on", FAST); };

  let currentLife = null;
  async function runLife() {
    meta.lifeNo++;
    $("#log").innerHTML = "";
    const L = new Life(D, structuredClone(meta.ledger), meta.karma, meta.lifeNo);
    currentLife = L;
    renderPanels(L, meta, D.cfg);
    addToLog(el("div", "beat birth",
      `<p>Kiếp thứ <b>${meta.lifeNo}</b>. Con đầu thai vào một nhà nông ở làng quê Bắc Bộ —
       là ${VN.sex[L.origin.sex]}, phận ${VN.birth_order[L.origin.birth_order]}.
       Tiếng khóc chào đời lẫn vào tiếng gà gáy sớm.</p>`));
    await beatPause(1200);

    await playLife(D, L, makeUiAdapter(L, meta, D.cfg), meta.diedChildLast);

    // kết toán
    const oldKarma = meta.karma;
    const verdict = judge(D, L, meta.karma);
    for (const t of L.tales) if (!meta.tales.includes(t)) meta.tales.push(t);
    if (L.deathCause && L.deathCause !== "heaven_calls_111" && !meta.deathsSeen.includes(L.deathCause))
      meta.deathsSeen.push(L.deathCause);
    meta.bestScore = Math.max(meta.bestScore, verdict.score);
    meta.diedChildLast = L.age <= 10;
    meta.ledger = carryLedger(L);
    meta.karma = verdict.newKarma;
    saveMeta(meta);

    await diemVuongScreen(D, L, meta, verdict, oldKarma);
    await runLife(); // đầu thai luôn
  }

  startScreen();
  if (AUTO) setTimeout(() => $("#btn-start").click(), 300);
}

window.addEventListener("error", (e) => {
  window.__errors = window.__errors || [];
  window.__errors.push(String(e.message));
});
document.addEventListener("DOMContentLoaded", main);
