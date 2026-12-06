// ===== Emblèmes de rang, diplômes de chapitre, « Ta semaine en images » =====
// ---- emblèmes : un blason par rang, du bronze au platine ----
const RK_EMB = [
  // [métal clair, métal foncé, symbole]
  ["#e8b98a", "#9a5b2c", '<path d="M32 44V30M32 34c-6 0-10-4-10-10 6 0 10 4 10 10zM32 31c5 0 8-3 8-8-5 0-8 3-8 8z"/>'],
  ["#f0c49a", "#a8632e", '<path d="M21 26c4-2 8-2 11 0v16c-3-2-7-2-11 0zM32 26c3-2 7-2 11 0v16c-4-2-8-2-11 0z"/>'],
  ["#eef1f5", "#8d97a5", '<path d="M24 22v8a8 8 0 0 0 16 0v-8M32 38v3a5 5 0 0 0 10 0v-3"/><circle cx="42" cy="36" r="2.5"/>'],
  ["#dbe9ff", "#6f8fb8", '<path d="M32 44s-11-6.5-11-14a6 6 0 0 1 11-3.3A6 6 0 0 1 43 30c0 7.5-11 14-11 14z"/><path d="M23 32h5l2-3 3 6 2-3h6" stroke-width="2"/>'],
  ["#ffe7a3", "#b8862e", '<path d="M32 22l3 6.5 7 .7-5.3 4.8 1.6 7-6.3-3.6-6.3 3.6 1.6-7-5.3-4.8 7-.7z"/><path d="M20 30c0 7 4 12 9 14M44 30c0 7-4 12-9 14" stroke-width="1.6"/>'],
  ["#fff0b8", "#c08a1f", '<path d="M20 29l12-6 12 6-12 6z"/><path d="M25 31.5v6c4 3 10 3 14 0v-6M44 29v8"/>'],
  ["#efe4ff", "#7d5bd6", '<path d="M21 40h22l2-14-7 5-6-9-6 9-7-5z"/><circle cx="32" cy="20" r="1.8"/><circle cx="19" cy="25" r="1.6"/><circle cx="45" cy="25" r="1.6"/>'],
];
function rankEmblem(i, cls) {
  const e = RK_EMB[Math.max(0, Math.min(RK_EMB.length - 1, i))],
    id = "rkg" + i;
  return (
    '<svg class="rke ' + (cls || "") + '" viewBox="0 0 64 72" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + e[0] + '"/><stop offset="1" stop-color="' + e[1] + '"/></linearGradient></defs>' +
    '<path d="M32 3l25 9v20c0 17-11 30-25 36C18 62 7 49 7 32V12z" fill="url(#' + id + ')" stroke="rgba(0,0,0,.25)" stroke-width="1"/>' +
    '<path d="M32 8l20 7.2V32c0 14-9 25-20 30-11-5-20-16-20-30V15.2z" fill="rgba(0,0,0,.18)" stroke="rgba(255,255,255,.55)" stroke-width="1.2"/>' +
    '<path d="M14 18c8-6 28-6 36 0" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none" stroke-linecap="round"/>' +
    '<g fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + e[2] + "</g></svg>"
  );
}
const rankIdx = (L) => Math.min(PR_RANKS.length - 1, Math.floor((L - 1) / 3));
if (typeof prLevelCard == "function") {
  const _plc = prLevelCard;
  prLevelCard = function () {
    const v = prLevel();
    return _plc.apply(this, arguments).replace('<div class="pglvt">', rankEmblem(rankIdx(v.L), "pgrk") + '<div class="pglvt">');
  };
}
if (typeof fxLevel == "function") {
  const _fl = fxLevel;
  fxLevel = function (v) {
    _fl(v);
    const c = document.querySelector(".fxlvl .fxlvc");
    if (c) c.insertAdjacentHTML("afterbegin", rankEmblem(rankIdx(v.L), "fxrk"));
  };
}
// galerie des rangs (page Progression)
function rkGallery() {
  const v = prLevel(),
    cur = rankIdx(v.L);
  return (
    '<div class="prc rkg"><div class="prh"><b>Rangs</b><small class="m">Un nouveau blason tous les 3 niveaux.</small></div><div class="rkgl">' +
    PR_RANKS.map((r, i) => '<div class="rkgi' + (i < cur ? " got" : i == cur ? " cur" : "") + '">' + rankEmblem(i) + "<b>" + esc(r) + "</b><small>" + (i <= cur ? (i == cur ? "Ton rang" : "Obtenu") : "Niveau " + (i * 3 + 1)) + "</small></div>").join("") +
    "</div></div>"
  );
}

// ---- diplômes : un parchemin par chapitre maîtrisé (≥ 80 %) ----
function dipCheck() {
  if (typeof chMastery != "function" || R.run) return;
  S.dipl = S.dipl || {};
  const nw = [];
  S.chap.forEach((c) => {
    if (!S.dipl[c.id] && chMastery(c).v >= 0.8) {
      S.dipl[c.id] = day();
      nw.push(c);
    }
  });
  if (!nw.length) return;
  save();
  if (S.dip0) setTimeout(() => dipShow(nw[0].id, true), 500);
  S.dip0 = 1;
}
function dipParch(c, d, big) {
  const m = M(c.mid);
  return (
    '<div class="dip' + (big ? " dipbig" : "") + '" style="--sc:' + m.couleur + '"><div class="dipi"><small>Diplôme de maîtrise</small><b>' + esc(c.titre) + "</b><span>" + esc(m.nom) + "</span>" +
    (big ? "<p>Décerné à " + esc(S.name || "toi") + " pour avoir maîtrisé ce chapitre en QCM et en flashcards.</p>" : "") +
    "<em>" + new Date((d || day()) + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) + '</em></div><span class="dips">' + ICO(m) + "</span></div>"
  );
}
function dipShow(id, isNew) {
  const c = CH(id);
  if (!c || !c.id) return;
  typeof fxOverlay == "function" && fxOverlay("fxdip", (isNew ? "<small>Nouveau diplôme</small>" : "") + dipParch(c, (S.dipl || {})[id], true) + '<div class="r" style="justify-content:center;margin-top:14px"><button class="b" onclick="this.closest(\'.fxov\').remove()">Fermer</button></div>');
  if (isNew && typeof sndPlay == "function") sndPlay("day");
}
function dipShelf() {
  const ds = Object.entries(S.dipl || {}).filter(([id]) => CH(id).id);
  return (
    '<div class="prc dipc"><div class="prh"><b>Mes diplômes</b><small class="m">' + (ds.length ? ds.length + " chapitre" + (ds.length > 1 ? "s" : "") + " maîtrisé" + (ds.length > 1 ? "s" : "") : "Maîtrise un chapitre (80 % en QCM et flashcards) pour obtenir ton premier diplôme.") + "</small></div>" +
    (ds.length ? '<div class="dipg">' + ds.sort((a, b) => (a[1] < b[1] ? 1 : -1)).map(([id, d]) => '<button onclick="dipShow(\'' + id + "')\">" + dipParch(CH(id), d) + "</button>").join("") + "</div>" : '<div class="dipgh" aria-hidden="true"><i></i><span>Diplôme</span><em></em><i></i></div>') +
    "</div>"
  );
}

// ---- journal de travail par chapitre et par jour (pour « chapitre phare ») ----
if (typeof jWork == "function") {
  const _jw = jWork;
  jWork = function (ch) {
    S.cw = S.cw || {};
    const d = day();
    (S.cw[d] = S.cw[d] || {})[ch] = (S.cw[d][ch] || 0) + 1;
    const ks = Object.keys(S.cw).sort();
    while (ks.length > 21) delete S.cw[ks.shift()];
    return _jw.apply(this, arguments);
  };
}

// ---- « Ta semaine en images » : récap en stories ----
function wkData(off) {
  const ds = [];
  for (let i = 6 + (off || 0); i >= (off || 0); i--) ds.push(day(-i));
  const sum = (o) => ds.reduce((a, d) => a + ((o || {})[d] || 0), 0),
    h = S.hist.filter((x) => ds.includes(x.d)),
    tm = sum(S.tm),
    ans = sum(S.act),
    best = h.length ? Math.max(...h.map((x) => x.s)) : null,
    moy = h.length ? h.reduce((a, x) => a + x.s, 0) / h.length : null,
    perDay = ds.map((d) => (S.tm || {})[d] || 0),
    bd = ds[perDay.indexOf(Math.max(...perDay))],
    chs = {};
  ds.forEach((d) => Object.entries((S.cw || {})[d] || {}).forEach(([c, n]) => (chs[c] = (chs[c] || 0) + n)));
  const top = Object.entries(chs).sort((a, b) => b[1] - a[1])[0];
  return { ds, tm, ans, ses: h.length, best, moy, perDay, bd, top: top ? CH(top[0]) : null, days: ds.filter((d) => (S.days || []).includes(d)).length };
}
function wkStories() {
  const w = wkData(0),
    p = wkData(7),
    fd = (d) => new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }),
    pct = (a, b) => (b ? Math.round(((a - b) / b) * 100) : null),
    dTm = pct(w.tm, p.tm),
    mx = Math.max(...w.perDay, 1);
  const slides = [
    ["#5e5ce6", "#0a84ff", "<small>Ta semaine en images</small><h2>" + esc(S.name || "Ta") + (S.name ? ", voici ta semaine" : " semaine") + "</h2><p>du " + fd(w.ds[0]) + " au " + fd(w.ds[6]) + "</p>"],
    ["#0a84ff", "#30b0c7", "<small>Temps de travail</small><h1>" + fmtH(w.tm) + "</h1>" + '<div class="wkb">' + w.perDay.map((v, i) => '<i style="height:' + Math.max(4, Math.round((v / mx) * 100)) + '%"><span>' + new Date(w.ds[i] + "T12:00").toLocaleDateString("fr-FR", { weekday: "narrow" }) + "</span></i>").join("") + "</div>" + (w.tm ? "<p>Ton meilleur jour : " + new Date(w.bd + "T12:00").toLocaleDateString("fr-FR", { weekday: "long" }) + "</p>" : "<p>Aucune session cette semaine… la prochaine sera la bonne.</p>") + (dTm !== null ? '<p class="wkd">' + (dTm >= 0 ? "▲ +" : "▼ ") + dTm + " % par rapport à la semaine d’avant</p>" : "")],
    ["#bf5af2", "#ff375f", "<small>QCM et flashcards</small><h1>" + w.ans.toLocaleString("fr-FR") + "</h1><p>" + (w.ans > 1 ? "réponses" : "réponse") + (w.ses ? " en " + w.ses + " session" + (w.ses > 1 ? "s" : "") : "") + "</p>" + (w.moy !== null ? '<div class="wkk"><div><b>' + pf(Math.round(w.moy * 10) / 10) + "</b><small>moyenne /20</small></div><div><b>" + pf(w.best) + "</b><small>meilleure note</small></div></div>" : "")],
    ["#ff9f0a", "#ff375f", "<small>Régularité</small><h1>" + w.days + "/7</h1><p>journée" + (w.days > 1 ? "s" : "") + " bouclée" + (w.days > 1 ? "s" : "") + '</p><div class="wkfl">' + icn("flame") + "<b>" + flame() + "</b><span>jour" + (flame() > 1 ? "s" : "") + " de flamme</span></div>"],
    w.top
      ? [M(w.top.mid).couleur, "#30d158", "<small>Chapitre phare</small><h2>" + esc(w.top.titre) + "</h2><p>" + esc(M(w.top.mid).nom) + "</p><p>C’est le chapitre que tu as le plus travaillé cette semaine.</p>"]
      : null,
    ["#30d158", "#0a84ff", "<small>La semaine prochaine</small><h2>" + (w.days >= 5 ? "Garde ce rythme" : w.days >= 3 ? "Encore un effort" : "On repart de plus belle") + "</h2><p>" + (S.exam && S.exam > day() ? "J-" + Math.ceil((new Date(S.exam) - new Date(day())) / 864e5) + " avant le concours." : "Chaque journée bouclée compte.") + '</p><button class="wkgo" onclick="wkClose();go(\'home\')">C’est parti</button>'],
  ].filter(Boolean);
  return slides;
}
function wkOpen() {
  const sl = wkStories();
  let o = $("wkov");
  if (o) o.remove();
  o = document.createElement("div");
  o.id = "wkov";
  o.className = "wkov";
  o.innerHTML =
    '<div class="wkbars">' + sl.map(() => "<i><b></b></i>").join("") + '</div><button class="wkx" onclick="wkClose()" aria-label="Fermer">✕</button>' +
    sl.map((s, i) => '<section class="wks" style="--a:' + s[0] + ";--b:" + s[1] + '" data-i="' + i + '"><div>' + s[2] + "</div></section>").join("");
  document.body.appendChild(o);
  WKS.i = 0;
  WKS.n = sl.length;
  o.onclick = (e) => {
    if (e.target.closest("button")) return;
    wkGo(e.clientX > innerWidth * 0.35 ? 1 : -1);
  };
  wkGo(0);
  S.wkSeen = day();
  save();
}
const WKS = { i: 0, n: 0, t: 0 };
function wkGo(d) {
  WKS.i += d;
  if (WKS.i >= WKS.n) return wkClose();
  WKS.i = Math.max(0, WKS.i);
  const o = $("wkov");
  if (!o) return;
  o.querySelectorAll(".wks").forEach((s, i) => s.classList.toggle("on", i == WKS.i));
  o.querySelectorAll(".wkbars i").forEach((b, i) => {
    b.className = i < WKS.i ? "done" : i == WKS.i ? "run" : "";
  });
  clearTimeout(WKS.t);
  WKS.t = setTimeout(() => wkGo(1), 6000);
}
function wkClose() {
  clearTimeout(WKS.t);
  const o = $("wkov");
  if (o) o.remove();
}
addEventListener("keydown", (e) => {
  if (!$("wkov")) return;
  if (e.key == "Escape") wkClose();
  if (e.key == "ArrowRight") wkGo(1);
  if (e.key == "ArrowLeft") wkGo(-1);
});
// carte d'accueil le dimanche (et le lundi) tant que le récap n'a pas été vu
function wkCard() {
  const dw = new Date().getDay();
  if (!(dw == 0 || dw == 1) || S.wkSeen == day() || (dw == 1 && S.wkSeen == day(-1))) return "";
  const w = wkData(dw == 1 ? 1 : 0);
  if (!w.tm && !w.ans) return "";
  return '<button class="wkcard" onclick="wkOpen()"><span class="wkci"><i></i><i></i><i></i></span><div><small>Nouveau</small><b>Ta semaine en images</b><span>' + fmtH(w.tm) + " de travail · " + w.ans + " réponses</span></div>" + icn("play") + "</button>";
}

// ---- branchements ----
if (typeof progPage == "function") {
  const _pp2 = progPage;
  progPage = function () {
    let h = _pp2.apply(this, arguments);
    h = '<button class="b wkbtn" onclick="wkOpen()">' + icn("play") + " Ma semaine en images</button>" + h;
    return h.replace('<div class="prgrid">', dipShelf() + rkGallery() + '<div class="prgrid">');
  };
}
if (typeof render == "function") {
  const _rrc = render;
  render = function () {
    const r = _rrc.apply(this, arguments);
    try {
      if (tab == "home" && !R.run && !document.querySelector(".wkcard")) {
        const c = wkCard(),
          top = document.querySelector("#app .hwtop");
        if (c && top) top.insertAdjacentHTML("afterend", c);
      }
      dipCheck();
    } catch (e) {}
    return r;
  };
}
