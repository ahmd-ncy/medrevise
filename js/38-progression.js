// ================= Ma progression (refaite), badges en médailles, carte de niveau =================
const pgNum = (x, d) => String(Math.round(x * Math.pow(10, d || 0)) / Math.pow(10, d || 0)).replace(".", ",");
function pgSpark(vals, w, h, col) {
  if (vals.length < 2) return "";
  const mx = Math.max(...vals, 1),
    mn = Math.min(...vals, 0),
    pts = vals.map((v, i) => [(i / (vals.length - 1)) * w, h - 4 - ((v - mn) / Math.max(0.001, mx - mn)) * (h - 8)]);
  const d = "M" + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
  return (
    '<svg class="pgsp" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="none"><path d="' + d + " L" + w + " " + h + " L0 " + h + 'Z" fill="' + col + '" fill-opacity=".18"/><path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="' + pts[pts.length - 1][0].toFixed(1) + '" cy="' + pts[pts.length - 1][1].toFixed(1) + '" r="4" fill="' + col + '"/></svg>'
  );
}
function pgReady() {
  const cov = S.chap.length ? S.chap.filter((c) => S.jm && S.jm[c.id]).length / S.chap.length : 0,
    ok = Object.values(S.cs || {}).reduce((a, x) => a + (x.ok || 0), 0),
    nn = Object.values(S.cs || {}).reduce((a, x) => a + (x.n || 0), 0),
    succ = nn ? ok / nn : 0,
    reg = prDays(14).filter((d) => (S.act || {})[d] || (S.tm || {})[d]).length / 14;
  return { v: Math.round((cov * 0.4 + succ * 0.4 + reg * 0.2) * 100), cov, succ, reg, nn };
}
function progPage() {
  const st = stats(),
    moy = st.moy === "–" ? null : +st.moy,
    rd = pgReady(),
    notes = S.hist.slice(-14).map((h) => h.s),
    w1 = prDays(7),
    w0 = prDays(7, 7),
    ses = (d) => S.hist.filter((h) => h.d === d).length,
    C = 2 * Math.PI * 58,
    rc = rd.v >= 70 ? "#30d158" : rd.v >= 40 ? "#ffd60a" : "#ff9f0a",
    lbl = rd.v >= 70 ? "Tu es sur la bonne voie" : rd.v >= 40 ? "Ça avance, continue" : rd.v > 0 ? "Le démarrage, c’est maintenant" : "Commence à réviser pour voir ton indice";
  const wk = (t, ic, col, vals, fmt, sum0) => {
    const s1 = vals.reduce((a, b) => a + b, 0),
      d = s1 - sum0,
      mx = Math.max(...vals, 1);
    return (
      '<div class="pgx" style="--k:' + col + '"><div class="pgxh"><span>' + icn(ic) + "</span><small>" + t + "</small></div><b>" + fmt(s1) + "</b>" +
      (s1 || sum0 ? '<em class="' + (d > 0 ? "up" : d < 0 ? "dn" : "") + '">' + (d > 0 ? "▲ " : d < 0 ? "▼ " : "= ") + (d ? fmt(Math.abs(d)) : "") + " vs semaine passée</em>" : '<em>aucune donnée</em>') +
      '<div class="pgxb">' + vals.map((v, i) => '<i style="height:' + Math.max(v ? 8 : 3, Math.round((v / mx) * 100)) + '%"' + (i == 6 ? ' class="on"' : "") + "></i>").join("") + "</div>" +
      '<div class="pgxl">' + w1.map((x) => "<span>" + new Date(x + "T12:00").toLocaleDateString("fr-FR", { weekday: "narrow" }) + "</span>").join("") + "</div></div>"
    );
  };
  const weak = S.chap
    .map((c) => ({ c, t: (S.cs || {})[c.id] }))
    .filter((x) => x.t && x.t.n >= 3)
    .map((x) => ({ ...x, p: x.t.ok / x.t.n }))
    .sort((a, b) => a.p - b.p)
    .slice(0, 5);
  const tm = Object.values(S.tm || {}).reduce((a, b) => a + b, 0);
  return (
    // en-tête : indice de préparation + moyenne et courbe
    '<div class="pgh"><div class="pghr"><svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="58" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="12"/><circle cx="70" cy="70" r="58" fill="none" stroke="' + rc + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - rd.v / 100) + '" transform="rotate(-90 70 70)" class="rcpa" style="--c0:' + C + '"/></svg>' +
    '<div><b>' + rd.v + "</b><small>/100</small></div></div>" +
    '<div class="pght"><span class="pghk">Indice de préparation</span><h1>' + lbl + "</h1>" +
    '<div class="pghm"><span><i style="width:' + Math.round(rd.cov * 100) + '%"></i></span><small>Programme commencé · ' + Math.round(rd.cov * 100) + " %</small></div>" +
    '<div class="pghm"><span><i style="width:' + Math.round(rd.succ * 100) + '%"></i></span><small>Réussite en QCM · ' + Math.round(rd.succ * 100) + " %</small></div>" +
    '<div class="pghm"><span><i style="width:' + Math.round(rd.reg * 100) + '%"></i></span><small>Régularité sur 14 jours · ' + Math.round(rd.reg * 100) + " %</small></div></div>" +
    '<div class="pghn"><small>Moyenne aux QCM</small><b>' + (moy === null ? "–" : pgNum(moy, 1)) + "<i>/20</i></b>" + (notes.length > 1 ? pgSpark(notes, 180, 56, "#fff") + "<small>" + notes.length + " dernières sessions</small>" : "<small>Fais une session pour voir ta courbe</small>") + "</div></div>" +
    // semaine
    '<h3 class="libh">Cette semaine</h3><div class="pgxg">' +
    wk("Réponses", "check", "#0a84ff", w1.map((d) => (S.act || {})[d] || 0), (x) => x, prSum(S.act, w0)) +
    wk("Temps de travail", "clock", "#30d158", w1.map((d) => Math.round(((S.tm || {})[d] || 0) / 60)), (x) => (x >= 60 ? Math.floor(x / 60) + " h " + String(x % 60).padStart(2, "0") : x + " min"), Math.round(prSum(S.tm, w0) / 60)) +
    wk("Sessions", "play", "#bf5af2", w1.map(ses), (x) => x, w0.reduce((a, d) => a + ses(d), 0)) +
    "</div>" +
    // chiffres clés
    '<h3 class="libh">Depuis le début</h3><div class="cxs pgk">' +
    [
      ["exam", "#0a84ff", st.n, "QCM répondus"],
      ["cards", "#ff9f0a", S.fc || 0, "cartes révisées"],
      ["play", "#bf5af2", S.hist.length, "sessions"],
      ["clock", "#30b0c7", fmtH(tm), "de travail"],
      ["flame", "#ff375f", flame() + " j", "de série"],
      ["check", "#30d158", (S.days || []).length, "journées bouclées"],
    ]
      .map((k) => '<div style="--k:' + k[1] + '">' + icn(k[0]) + "<b>" + k[2] + "</b><small>" + k[3] + "</small></div>")
      .join("") +
    "</div>" +
    // courbe des notes
    '<h3 class="libh">Courbe de mes notes</h3><div class="c pgcv" id="chbox">' + chart() + "</div>" +
    // maîtrise
    '<div class="pg2">' + (typeof prMastery == "function" ? prMastery() : "") + '<div class="prc pgrad"><h3>Profil par UE</h3>' + ((radar().match(/<svg[\s\S]*?<\/svg>/) || [""])[0]) + '<p class="m" style="margin:6px 0 0;font-size:12.5px">Plus la forme s’étend vers une UE, mieux tu la réussis.</p></div></div>' +
    (weak.length
      ? '<h3 class="libh">À retravailler en priorité</h3><div class="pgxk">' +
        weak
          .map((x) => {
            const m = M(x.c.mid),
              p = Math.round(x.p * 100),
              col = p < 50 ? "#ff453a" : p < 70 ? "#ff9f0a" : "#30d158";
            return '<button class="pgxi" style="--sc:' + m.couleur + ";--pc:" + col + '" onclick="chSheet(\'' + x.c.id + '\')"><span class="pgxr" style="--p:' + p + '"><b>' + p + "%</b></span><div><small>" + esc(m.nom) + "</small><b>" + esc(x.c.titre) + "</b><em>" + x.t.n + " réponses</em></div>" + icn("chev") + "</button>";
          })
          .join("") +
        "</div>"
      : "") +
    prRecords() +
    prBadges() +
    '<div class="prgrid">' + prHeat() + "</div>" +
    memo() +
    atlasStats()
  );
}
// ===== Badges : 9 familles à trois paliers (bronze, argent, or), même métal que les blasons de rang =====
// Chaque badge a un identifiant stable (« qcm:2 » = QCM argent) : renommer un badge ne relance pas sa célébration.
const BDG_MET = [
    ["#f0c49a", "#a8632e", "Bronze"],
    ["#eef1f5", "#8d97a5", "Argent"],
    ["#ffe7a3", "#b8862e", "Or"],
  ],
  // [id, nom, icône, paliers, description d'un palier, unité courte]
  BDG = [
    ["flamme", "Régularité", "flame", [7, 30, 100], (n) => n + " jours d’affilée", (n) => n + " j"],
    ["qcm", "QCM", "exam", [100, 1000, 5000], (n) => n.toLocaleString("fr-FR") + " QCM répondus", (n) => n.toLocaleString("fr-FR")],
    ["cartes", "Mémoire", "cards", [500, 2500, 10000], (n) => n.toLocaleString("fr-FR") + " cartes révisées", (n) => n.toLocaleString("fr-FR")],
    ["precision", "Précision", "target", [14, 16, 18], (n) => "Une série d’au moins 10 QCM à " + n + "/20", (n) => String(Math.round(n * 10) / 10).replace(".", ",") + "/20"],
    ["programme", "Programme", "book", [10, 30, 60], (n) => n + " chapitres commencés", (n) => n + " chap."],
    ["temps", "Endurance", "clock", [10, 50, 200], (n) => n + " h de travail", (n) => n + " h"],
    ["jours", "Journées bouclées", "check", [10, 50, 150], (n) => n + " journées bouclées", (n) => String(n)],
    ["diplomes", "Maîtrise", "trophy", [1, 10, 25], (n) => n + " diplôme" + (n > 1 ? "s" : "") + " de chapitre", (n) => String(n)],
    ["atlas", "Anatomiste", "atlas", [10, 50, 200], (n) => n + " quiz dans l’atlas", (n) => String(n)],
  ];
// valeurs de l'utilisateur
function bdgMine() {
  const tm = Object.values(S.tm || {}).reduce((a, b) => a + b, 0),
    v = {
      flamme: typeof prBestStreak == "function" ? prBestStreak() : flame(),
      qcm: stats().n,
      cartes: S.fc || 0,
      precision: Math.max(0, ...S.hist.filter((h) => (h.n || 0) >= 10).map((h) => +h.s || 0)),
      programme: Object.keys(S.jm || {}).length,
      temps: Math.floor(tm / 3600),
      jours: S.days.length,
      diplomes: Object.keys(S.dipl || {}).length,
    };
  if (typeof atlasOk != "function" || atlasOk()) v.atlas = ((S.atq || {}).hist || []).length;
  return v;
}
// valeurs d'un membre, depuis les statistiques envoyées au serveur (vue administrateur)
function bdgFromStats(st, atlas) {
  const n = (x) => (Number.isFinite(+x) ? +x : 0);
  return { flamme: n(st.flamme), qcm: n(st.qcm), cartes: n(st.cartes), programme: n(st.commences), temps: Math.floor(n(st.temps) / 60), jours: n(st.jours) };
}
// liste calculée : palier obtenu (0 à 3), palier suivant et progression
function bdgCalc(v) {
  return BDG.filter((b) => v[b[0]] !== undefined).map((b) => {
    const x = v[b[0]],
      t = b[3].filter((s) => x >= s).length,
      nx = b[3][t];
    return { id: b[0], n: b[1], ic: b[2], t, x, nx, p: nx ? Math.min(1, x / nx) : 1, b };
  });
}
// médaille : disque métal du palier obtenu, ou silhouette sombre avec l'anneau du palier suivant
function bdgMedal(c, cls) {
  const m = BDG_MET[Math.max(0, c.t - 1)],
    nm = BDG_MET[Math.min(2, c.t)];
  return (
    '<span class="bdm' + (c.t ? " ok" : "") + (cls ? " " + cls : "") + '" style="--m1:' + m[0] + ";--m2:" + m[1] + ";--n1:" + nm[1] + ";--p:" + Math.round(c.p * 100) + '"><span class="bdmi">' + icn(c.ic) + "</span>" +
    (c.t ? '<span class="bdms">' + "<i></i>".repeat(c.t) + "</span>" : "") +
    "</span>"
  );
}
// ce qu'il reste : « encore 940 », ou la note visée pour la précision
const bdgLeft = (c) => (c.id == "precision" ? "viser " + c.b[5](c.nx) : "encore " + c.b[5](c.nx - c.x));
const bdgNx = (c) => (c.nx ? c.n + " " + BDG_MET[c.t][2].toLowerCase() : null);
// prochain badge : celui dont le palier suivant est le plus proche
function bdgNextOf(L) {
  return L.filter((c) => c.nx).sort((a, b) => b.p - a.p)[0] || null;
}
// pour la relance d'un membre (administration)
function bdgNext(st, atlas) {
  const c = bdgNextOf(bdgCalc(bdgFromStats(st, atlas)));
  return c ? { n: bdgNx(c), left: c.b[5](c.nx - c.x) } : null;
}
// page Ma progression : toutes les familles
function prBadges() {
  const L = bdgCalc(bdgMine()),
    got = L.reduce((a, c) => a + c.t, 0),
    nx = bdgNextOf(L);
  return (
    '<div class="prc bdg" id="bdgs"><div class="bdgh"><b>Badges</b><small>' + got + " / " + L.length * 3 + "</small></div>" +
    (nx ? '<button class="bdgnx" onclick="bdgOpen(\'' + nx.id + "')\">" + bdgMedal(Object.assign({}, nx, { t: 0 }), "sm") + "<span><small>Prochain</small><b>" + esc(bdgNx(nx)) + "</b></span><em>" + esc(bdgLeft(nx)) + "</em></button>" : "") +
    '<div class="bdgg">' + L.map((c) => '<button class="bdgi" onclick="bdgOpen(\'' + c.id + "')\">" + bdgMedal(c) + "<b>" + esc(c.n) + "</b></button>").join("") + "</div></div>"
  );
}
// Profil : bande compacte (derniers obtenus + prochain), mène à la page complète
function bdgStripMine() {
  const L = bdgCalc(bdgMine()),
    dd = S.bdgd || {},
    got = L.filter((c) => c.t).sort((a, b) => String(dd[b.id + ":" + b.t] || "").localeCompare(String(dd[a.id + ":" + a.t] || "")) || b.t - a.t).slice(0, 3),
    nx = bdgNextOf(L);
  if (!got.length && !nx) return "";
  return (
    '<button class="prc bdgs" onclick="R.ps=\'progres\';render();setTimeout(()=>$(\'bdgs\')?.scrollIntoView({block:\'start\'}),60)"><div class="bdgh"><b>Badges</b><small>' + L.reduce((a, c) => a + c.t, 0) + " / " + L.length * 3 + " " + icn("chev") + "</small></div>" +
    '<div class="bdgsr">' + got.map((c) => bdgMedal(c, "sm")).join("") + (nx ? '<span class="bdgsn">' + bdgMedal(Object.assign({}, nx, { t: 0 }), "sm") + "<span><small>Prochain · " + esc(bdgLeft(nx)) + "</small><b>" + esc(bdgNx(nx)) + "</b></span></span>" : "") + "</div></button>"
  );
}
// fiche d'un membre (administration)
function bdgStrip(st, atlas) {
  if (!st) return "";
  const L = bdgCalc(bdgFromStats(st, atlas)),
    got = L.filter((c) => c.t).sort((a, b) => b.t - a.t);
  return (
    '<div class="c adc bdga"><div class="adch"><b>Badges</b><small>' + L.reduce((a, c) => a + c.t, 0) + " paliers</small></div>" +
    (got.length ? '<div class="bdgsr">' + got.map((c) => '<span class="bdga1">' + bdgMedal(c, "sm") + "<small>" + esc(c.n) + "</small></span>").join("") + "</div>" : '<p class="adgr" style="margin:0">Aucun badge pour l’instant.</p>') +
    "</div>"
  );
}
// détail d'un badge : les trois paliers
function bdgOpen(id) {
  const c = bdgCalc(bdgMine()).find((x) => x.id == id);
  if (!c) return;
  const dd = S.bdgd || {};
  adSheet(esc(c.n), () =>
    '<div class="bdgd">' + bdgMedal(c, "bdl") + "<p>" + (c.nx ? esc(c.b[5](c.x)) + " sur " + esc(c.b[5](c.nx)) + " pour le palier " + BDG_MET[c.t][2].toLowerCase() : "Tous les paliers obtenus") + "</p></div>" +
    '<div class="bdgt">' +
    c.b[3]
      .map((s, i) => {
        const ok = c.t > i,
          d = dd[id + ":" + (i + 1)];
        return '<div class="' + (ok ? "ok" : "") + '" style="--m1:' + BDG_MET[i][0] + ";--m2:" + BDG_MET[i][1] + '"><i></i><span><b>' + BDG_MET[i][2] + "</b><small>" + esc(c.b[4](s)) + "</small></span><em>" + (ok ? (d ? new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : icn("check")) : Math.round(Math.min(1, c.x / s) * 100) + " %") + "</em></div>";
      })
      .join("") +
    "</div>",
  );
}
// paliers obtenus, en identifiants stables (pour la célébration)
function bdgEarned() {
  const out = [];
  bdgCalc(bdgMine()).forEach((c) => {
    for (let i = 1; i <= c.t; i++) out.push({ id: c.id + ":" + i, c: Object.assign({}, c, { t: i, p: 1 }), n: c.n + " " + BDG_MET[i - 1][2].toLowerCase(), d: c.b[4](c.b[3][i - 1]) });
  });
  return out;
}
// carte de niveau : anneau doré, rang suivant
function prLevelCard() {
  const v = prLevel(),
    C = 2 * Math.PI * 25,
    nx = PR_RANKS[Math.min(PR_RANKS.length - 1, Math.floor(v.L / 3))];
  return (
    '<div class="pglv"><span class="pglvr"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="25" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="5"/><circle cx="30" cy="30" r="25" fill="none" stroke="url(#pglg)" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - v.p) + '" transform="rotate(-90 30 30)"/><defs><linearGradient id="pglg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ff9f0a"/></linearGradient></defs></svg><b>' + v.L + "</b></span>" +
    '<div class="pglvt"><small>Niveau ' + v.L + "</small><b>" + esc(v.rank) + "</b><em>" + v.xp.toLocaleString("fr-FR") + (v.xp > 1 ? " points" : " point") + " · encore " + v.left.toLocaleString("fr-FR") + " pour le niveau " + (v.L + 1) + (nx != v.rank ? " (" + esc(nx) + ")" : "") + "</em></div></div>"
  );
}
