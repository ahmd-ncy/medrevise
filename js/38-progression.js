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
    succ = indReussite(),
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
    // seulement ce qui est vraiment fragile : sous 70 % et sans diplôme
    .filter((x) => x.p < 0.7 && !(S.dipl || {})[x.c.id])
    .sort((a, b) => a.p - b.p)
    .slice(0, 5);
  const tm = Object.values(S.tm || {}).reduce((a, b) => a + b, 0);
  return (
    // en-tête : indice de préparation + moyenne et courbe
    '<div class="pgh"><div class="pghr"><svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="58" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="12"/><circle cx="70" cy="70" r="58" fill="none" stroke="' + rc + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - rd.v / 100) + '" transform="rotate(-90 70 70)" class="rcpa" style="--c0:' + C + '"/></svg>' +
    '<div><b>' + rd.v + "</b><small>/100</small></div></div>" +
    '<div class="pght"><span class="pghk">Indice de préparation</span><h1>' + lbl + "</h1>" +
    '<div class="pghm"><span><i style="width:' + Math.round(rd.cov * 100) + '%"></i></span><small>Programme commencé · ' + Math.round(rd.cov * 100) + " %</small></div>" +
    '<div class="pghm"><span><i style="width:' + Math.round(rd.succ * 100) + '%"></i></span><small>Réussite en QCM · ' + Math.round(rd.succ * 100) + " %</small></div>" +
    '<div class="pghm"><span><i style="width:' + Math.round(rd.reg * 100) + '%"></i></span><small>Régularité sur 14 jours · ' + Math.round(rd.reg * 100) + " %</small></div></div>" +
    '<div class="pghn"><small>Moyenne aux QCM</small><b>' + (moy === null ? "–" : pgNum(moy, 1)) + "<i>/20</i></b>" + (notes.length > 1 ? pgSpark(notes, 180, 56, "#fff") + "<small>" + notes.length + " dernières sessions</small>" : "<small>Fais une session pour voir ta courbe</small>") + "</div></div>" +
    // semaine
    '<h3 class="libh">Cette semaine</h3><div class="pgxg" data-k="0"><div class="pgxs">' + ["Réponses", "Temps", "Sessions"].map((t, i) => '<button onclick="this.parentNode.parentNode.dataset.k=' + i + '">' + t + "</button>").join("") + "</div>" +
    wk("Réponses", "check", "#0a84ff", w1.map((d) => (S.act || {})[d] || 0), (x) => x, prSum(S.act, w0)) +
    wk("Temps de travail", "clock", "#30d158", w1.map((d) => Math.round(((S.tm || {})[d] || 0) / 60)), (x) => (x >= 60 ? Math.floor(x / 60) + " h " + String(x % 60).padStart(2, "0") : x + " min"), Math.round(prSum(S.tm, w0) / 60)) +
    wk("Sessions", "play", "#bf5af2", w1.map(ses), (x) => x, w0.reduce((a, d) => a + ses(d), 0)) +
    "</div>" +
    // courbe des notes
    '<h3 class="libh">Courbe de mes notes</h3><div class="c pgcv" id="chbox">' + chart() + "</div>" +
    // maîtrise : rosace, réussite par UE et profil réunis dans une seule carte à onglets
    '<h3 class="libh">Maîtrise</h3><div class="pgmx" data-k="0"><div class="pgxs">' + ["Maîtrise", "Réussite", "Profil"].map((t, i) => '<button onclick="this.parentNode.parentNode.dataset.k=' + i + '">' + t + "</button>").join("") + "</div>" +
    '<div class="pg2">' + (typeof prMastery == "function" ? prMastery() : "") + '<div class="prc pgrad"><h3>Profil par UE</h3>' + ((radar().match(/<svg[\s\S]*?<\/svg>/) || [""])[0]) + '<p class="m" style="margin:6px 0 0;font-size:12.5px">Plus la forme s’étend vers une UE, mieux tu la réussis.</p></div></div></div>' +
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
    // Records et mosaïque restent sur le Profil : pas de doublon ici
    prBadges() +
    "<!--dip-->" +
    memo() +
    atlasStats()
  );
}
// ===== Badges : 9 familles à quatre paliers (bronze, argent, or, platine), même métal que les blasons de rang =====
// Chaque badge a un identifiant stable (« qcm:2 » = QCM argent) : renommer un badge ne relance pas sa célébration.
const BDG_MET = [
    ["#f0c49a", "#a8632e", "Bronze"],
    ["#eef1f5", "#8d97a5", "Argent"],
    ["#ffe7a3", "#b8862e", "Or"],
    ["#ffffff", "#8d9fc7", "Platine"],
  ],
  // [id, nom, icône, paliers, description d'un palier, unité courte]
  BDG = [
    ["flamme", "Régularité", "flame", [7, 30, 100, 200], (n) => n + " jours d’affilée", (n) => n + " j"],
    ["qcm", "QCM", "exam", [100, 1000, 5000, 15000], (n) => n.toLocaleString("fr-FR") + " QCM répondus", (n) => n.toLocaleString("fr-FR")],
    ["cartes", "Mémoire", "cards", [500, 2500, 10000, 30000], (n) => n.toLocaleString("fr-FR") + " cartes révisées", (n) => n.toLocaleString("fr-FR")],
    ["precision", "Précision", "target", [14, 16, 18, 19], (n) => "Une série d’au moins 10 QCM à " + n + "/20", (n) => String(Math.round(n * 10) / 10).replace(".", ",") + "/20"],
    ["programme", "Programme", "book", [10, 30, 60, 100], (n) => n + " chapitres commencés", (n) => n + " chap."],
    ["temps", "Endurance", "clock", [10, 50, 200, 500], (n) => n + " h de travail", (n) => n + " h"],
    ["jours", "Journées bouclées", "check", [10, 50, 150, 250], (n) => n + " journées bouclées", (n) => String(n)],
    ["diplomes", "Maîtrise", "trophy", [1, 10, 25, 50], (n) => n + " diplôme" + (n > 1 ? "s" : "") + " de chapitre", (n) => String(n)],
    ["atlas", "Anatomiste", "atlas", [10, 50, 200, 500], (n) => n + " quiz dans l’atlas", (n) => String(n)],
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
// médaille : emblème propre à la famille, frappé dans le métal ; forme selon le palier
// (bronze rond, argent cranté, or en rosace avec ruban) ; verrouillée = empreinte en creux.
// Autour, trois segments : un par palier, le segment en cours se remplit.
const BDG_GLY = {
  flamme: '<path class="g" d="M12 2c1 4 5.5 6 5.5 11.5a5.5 5.5 0 0 1-11 0c0-2.3 1.1-3.9 2.2-5 0 2.2 1 3.2 2.1 3.3C9.700 8.700 10.900 5.400 12 2z"/><path class="h" d="M12.300 12.200c.7 1.500 2.100 2.300 2.100 4a2.400 2.400 0 0 1-4.800 0c0-1.100.6-1.800 1.100-2.200.2 1 .7 1.300 1.100 1.300-.3-1.100.1-2.100.5-3.100z"/>',
  qcm: '<path class="g" d="M5 2.500h10.500l3.500 3.500v15.500H5z"/><path class="hs" d="M8 13l2.700 2.700L16.300 10"/>',
  cartes: '<path class="g" d="M11.300 4.200C9.800 2.900 7.200 3.200 6.300 5 4.400 5.100 3.200 6.900 3.800 8.600 2.300 9.600 2.300 12 3.700 13c-.5 1.900.9 3.600 2.900 3.500.6 1.700 2.600 2.600 4.700 1.700z"/><path class="g" d="M12.700 4.200c1.500-1.300 4.100-1 5 .8 1.900.1 3.100 1.900 2.500 3.600 1.500 1 1.500 3.400.1 4.400.5 1.900-.9 3.600-2.900 3.500-.6 1.700-2.600 2.600-4.700 1.700z"/><path class="hs" d="M8.500 7.500c1 .5 1.400 1.400 1.200 2.500M6 12c1.200-.4 2.400 0 3 1M15.500 7.500c-1 .5-1.400 1.400-1.200 2.500M18 12c-1.200-.4-2.400 0-3 1M12 4.500v13.500"/><path class="g" d="M10.500 18.800h3l-.4 2.700h-2.200z"/>',
  precision: '<circle class="g" cx="11" cy="13" r="9"/><circle class="h" cx="11" cy="13" r="6"/><circle class="g" cx="11" cy="13" r="3"/><path class="hs" d="M11 13l8.500-8.500"/><path class="g" d="M17.500 2.500l4 4-2.500.5-2-2z"/>',
  programme: '<path class="g" d="M2.500 6.500c3.200-1.700 6.300-1.700 9.500 0v13.500c-3.200-1.700-6.300-1.700-9.500 0zM21.500 6.500c-3.200-1.700-6.300-1.700-9.500 0v13.500c3.200-1.700 6.300-1.700 9.500 0z"/><path class="hs" d="M5 10c1.700-.6 3.300-.6 5 0M5 13c1.700-.6 3.300-.6 5 0M14 10c1.700-.6 3.300-.6 5 0"/>',
  temps: '<path class="g" d="M5.500 2.500h13v2.200c0 3.200-3.100 5.300-4.700 7.300 1.600 2 4.700 4.100 4.700 7.300v2.200h-13v-2.200c0-3.200 3.100-5.300 4.700-7.300-1.600-2-4.700-4.100-4.700-7.300z"/><path class="h" d="M8.700 19.300c0-1.500 1.700-2.600 3.300-3.600 1.600 1 3.300 2.100 3.300 3.600zM9.800 7h4.400c-.5 1.100-1.300 1.700-2.200 2.400-.9-.7-1.700-1.300-2.200-2.400z"/>',
  jours: '<rect class="g" x="3.500" y="5" width="17" height="16" rx="2.500"/><path class="hs" d="M8 3v4M16 3v4"/><path class="hs" d="M8.500 14l2.500 2.500 4.800-5"/>',
  diplomes: '<path class="g" d="M12 3.500l10.500 5.200L12 14 1.500 8.700z"/><path class="g" d="M6 11.300v4.500c2.700 2.600 9.300 2.600 12 0v-4.500L12 14.300z"/><path class="hs" d="M20.500 9.300v6.500"/>',
  atlas: '<path class="g" d="M12 2.500c-4.700 0-8.300 3.300-8.300 7.800 0 2.500 1.100 4.200 2.600 5.300V19h3.200v-2h1.200v2h2.600v-2h1.200v2h3.200v-3.400c1.500-1.100 2.600-2.800 2.600-5.300 0-4.500-3.600-7.800-8.300-7.800z"/><circle class="h" cx="8.900" cy="11" r="2.100"/><circle class="h" cx="15.100" cy="11" r="2.100"/>',
};
let BDG_UID = 0;
// contour de la pièce selon le palier (centre 32,30)
function bdgShape(t) {
  const P = (k, r1, r2) => {
    let d = "";
    for (let i = 0; i < k * 2; i++) {
      const r = i % 2 ? r2 : r1,
        a = (Math.PI * i) / k - Math.PI / 2;
      d += (i ? "L" : "M") + (32 + r * Math.cos(a)).toFixed(2) + " " + (30 + r * Math.sin(a)).toFixed(2);
    }
    return d + "Z";
  };
  return t == 4 ? P(16, 28, 22) : t == 3 ? P(12, 26.5, 23.5) : t == 2 ? P(30, 25.5, 24) : "M32 5a25 25 0 1 1 0 50a25 25 0 1 1 0-50Z";
}
function bdgMedal(c, cls) {
  const t = c.t,
    m = BDG_MET[Math.max(0, t - 1)],
    nm = BDG_MET[Math.min(3, t)],
    id = "bdg" + ++BDG_UID,
    gl = BDG_GLY[c.id] || "",
    // trois segments autour : un par palier
    seg = [0, 1, 2, 3]
      .map((i) => {
        const a0 = -90 + i * 90 + 6,
          a1 = a0 + 78,
          f = t > i ? 1 : t == i ? c.p : 0,
          arc = (x0, x1) => {
            const r = 30.5,
              P = (a) => (32 + r * Math.cos((a * Math.PI) / 180)).toFixed(2) + " " + (30 + r * Math.sin((a * Math.PI) / 180)).toFixed(2);
            return "M" + P(x0) + "A" + r + " " + r + " 0 0 1 " + P(x1);
          };
        return '<path class="bdsg" d="' + arc(a0, a1) + '"/>' + (f > 0.01 ? '<path class="bdsf" style="stroke:' + (t > i ? BDG_MET[i][1] : nm[1]) + '" d="' + arc(a0, a0 + 78 * Math.min(1, f)) + '"/>' : "");
      })
      .join(""),
    sh = bdgShape(Math.max(1, t)),
    g = '<g transform="translate(15.200 13.200) scale(1.4)">' + gl + "</g>";
  return (
    '<span class="bdm' + (t ? " ok" : "") + (t == 3 ? " or" : t == 4 ? " pt" : "") + (cls ? " " + cls : "") + '" style="--m1:' + m[0] + ";--m2:" + m[1] + ";--n1:" + nm[1] + '">' +
    '<svg class="bdv" viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="' + id + 'g" cx=".34" cy=".26" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".18" stop-color="' + m[0] + '"/><stop offset="1" stop-color="' + m[1] + '"/></radialGradient><clipPath id="' + id + 'c"><path d="' + sh + '"/></clipPath></defs>' +
    seg +
    (t
      ? (t >= 3 ? '<path class="bdrb" d="M23 38l-10 31 7.500-4.500 5.500 6 7.500-27z"/><path class="bdrb r2" d="M41 38l10 31-7.500-4.500-5.500 6-7.500-27z"/>' : "") +
        '<path d="' + sh + '" fill="url(#' + id + 'g)" class="bdpc"/>' +
        '<circle cx="32" cy="30" r="19.500" class="bdrg"/>' +
        '<g class="bdem" style="--e:' + m[1] + '"><g transform="translate(0 .8)" class="bdlo">' + g + "</g>" + g + "</g>" +
        '<g clip-path="url(#' + id + 'c)"><rect class="bdsh" x="-40" y="-10" width="18" height="90" transform="rotate(20 32 30)"/></g>'
      : '<path d="' + bdgShape(1) + '" class="bdho"/><path d="' + bdgShape(1) + '" class="bdho2"/><g class="bdem0">' + g + "</g>") +
    "</svg></span>"
  );
}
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
    '<div class="prc bdg" id="bdgs"><div class="bdgh"><b>Badges</b><small>' + got + " / " + L.length * 4 + "</small></div>" +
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
    '<button class="prc bdgs" onclick="R.ps=\'progres\';render();setTimeout(()=>$(\'bdgs\')?.scrollIntoView({block:\'start\'}),60)"><div class="bdgh"><b>Badges</b><small>' + L.reduce((a, c) => a + c.t, 0) + " / " + L.length * 4 + " " + icn("chev") + "</small></div>" +
    '<div class="bdgsr">' + got.map((c) => bdgMedal(c, "sm")).join("") + (nx ? '<span class="bdgsn">' + bdgMedal(Object.assign({}, nx, { t: 0 }), "sm") + "<span><small>Prochain · " + esc(bdgLeft(nx)) + "</small><b>" + esc(bdgNx(nx)) + "</b></span></span>" : "") + "</div></button>"
  );
}
// fiche d'un membre (administration)
function bdgStrip(st, atlas) {
  if (!st) return "";
  const L = bdgCalc(bdgFromStats(st, atlas)),
    got = L.filter((c) => c.t).sort((a, b) => b.t - a.t);
  return (
    '<div class="c adc bdga"><div class="adch"><b>Badges</b><small>' + L.reduce((a, c) => a + c.t, 0) + " palier" + (L.reduce((a, c) => a + c.t, 0) > 1 ? "s" : "") + " obtenu" + (L.reduce((a, c) => a + c.t, 0) > 1 ? "s" : "") + "</small></div>" +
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
        return '<div class="' + (ok ? "ok" : "") + '" style="--m1:' + BDG_MET[i][0] + ";--m2:" + BDG_MET[i][1] + '">' + bdgMedal(Object.assign({}, c, { t: ok ? i + 1 : 0, p: ok ? 1 : Math.min(1, c.x / s) }), "xs") + '<span><b>' + BDG_MET[i][2] + "</b><small>" + esc(c.b[4](s)) + "</small></span><em>" + (ok ? (d ? new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) : icn("check")) : Math.round(Math.min(1, c.x / s) * 100) + " %") + "</em></div>";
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
