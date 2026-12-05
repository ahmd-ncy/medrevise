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
    '<div class="prgrid">' + prHeat() + "</div>" +
    prBadges() +
    memo() +
    atlasStats()
  );
}
// badges : des médailles
function prBadges() {
  const st = stats(),
    tm = Object.values(S.tm || {}).reduce((a, b) => a + b, 0),
    bs = prBestStreak(),
    started = Object.keys(S.jm || {}).length,
    best = S.hist.length ? Math.max(...S.hist.map((h) => h.s)) : 0,
    atl = ((S.atq || {}).hist || []).length,
    B = [
      ["flame", "#ff9f0a", "Une semaine", "7 jours d’affilée", bs, 7],
      ["flame", "#ff375f", "Un mois", "30 jours d’affilée", bs, 30],
      ["check", "#30d158", "Centurion", "100 QCM répondus", st.n, 100],
      ["trophy", "#ffd60a", "Marathonien", "1 000 QCM répondus", st.n, 1000],
      ["cards", "#ff9f0a", "Mémoire vive", "500 cartes révisées", S.fc || 0, 500],
      ["target", "#0a84ff", "Presque parfait", "Une session à 16/20", best >= 16 ? 1 : 0, 1],
      ["book", "#5e5ce6", "Lancé", "10 chapitres commencés", started, 10],
      ["clock", "#30b0c7", "Dix heures", "10 h de travail", Math.floor(tm / 3600), 10],
      ["atlas", "#64d2ff", "Anatomiste", "10 quiz dans l’atlas", atl, 10],
    ],
    got = B.filter((b) => b[4] >= b[5]).length;
  return (
    '<div class="prc pgbd"><div class="pgbdh"><b>Badges</b><span><i style="width:' + Math.round((got / B.length) * 100) + '%"></i></span><small>' + got + " / " + B.length + "</small></div><div class=\"pgbg\">" +
    B.map((b) => {
      const ok = b[4] >= b[5],
        p = Math.min(1, b[4] / b[5]);
      return (
        '<div class="pgb' + (ok ? " ok" : "") + '" style="--k:' + b[1] + ";--p:" + Math.round(p * 100) + '" title="' + esc(b[3]) + '"><span class="pgbm"><span>' + icn(b[0]) + "</span></span><b>" + esc(b[2]) + "</b><small>" + (ok ? "Obtenu" : Math.min(b[4], b[5]).toLocaleString("fr-FR") + " / " + b[5].toLocaleString("fr-FR")) + "</small><em>" + esc(b[3]) + "</em></div>"
      );
    }).join("") +
    "</div></div>"
  );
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
