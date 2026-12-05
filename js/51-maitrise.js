// ===== Rosace de maîtrise (un pétale par chapitre) et mosaïque de l'année =====
// maîtrise d'un chapitre, de 0 à 1 : réussite aux QCM (pondérée par le nombre de réponses)
// et solidité des flashcards (stabilité FSRS), un minimum s'il est commencé dans le planning
function chMastery(c) {
  const t = (S.cs || {})[c.id],
    qn = t && t.n ? t.n : 0,
    qp = qn ? (t.ok / t.n) * Math.min(1, qn / 10) : null,
    cs = S.cards.filter((x) => x.ch === c.id),
    seen = cs.filter((x) => x.fs),
    cp = cs.length ? cs.reduce((a, x) => a + (x.fs ? Math.min(1, (x.fs.s || 0) / 21) : 0), 0) / cs.length : null;
  let m = qp !== null && cp !== null ? 0.55 * qp + 0.45 * cp : qp !== null ? qp : cp !== null ? cp : 0;
  if (S.jm && S.jm[c.id]) m = Math.max(m, 0.06);
  return { v: Math.max(0, Math.min(1, m)), qn, nc: cs.length, seen: seen.length, started: !!(S.jm && S.jm[c.id]) };
}
function rosace() {
  const mats = S.mat.filter((m) => S.chap.some((c) => c.mid === m.id));
  const list = [];
  mats.forEach((m) => S.chap.filter((c) => c.mid === m.id).forEach((c) => list.push({ c, m, ...chMastery(c) })));
  if (!list.length) return "";
  const N = list.length,
    gaps = mats.length > 1 ? mats.length : 0,
    G = 0.05, // écart entre deux UE (radians)
    tot = Math.PI * 2 - gaps * G,
    step = tot / N,
    cx = 160,
    cy = 160,
    r0 = 46,
    r1 = 148,
    pol = (r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  let a = gaps ? G / 2 : 0,
    prev = null,
    petals = "",
    arcs = "";
  const wedge = (ra, rb, a0, a1) => {
    const [x0, y0] = pol(ra, a0),
      [x1, y1] = pol(rb, a0),
      [x2, y2] = pol(rb, a1),
      [x3, y3] = pol(ra, a1),
      lg = a1 - a0 > Math.PI ? 1 : 0;
    return "M" + x0.toFixed(1) + " " + y0.toFixed(1) + "L" + x1.toFixed(1) + " " + y1.toFixed(1) + "A" + rb + " " + rb + " 0 " + lg + " 1 " + x2.toFixed(1) + " " + y2.toFixed(1) + "L" + x3.toFixed(1) + " " + y3.toFixed(1) + "A" + ra + " " + ra + " 0 " + lg + " 0 " + x0.toFixed(1) + " " + y0.toFixed(1) + "Z";
  };
  const ueStart = {};
  list.forEach((x, i) => {
    if (prev && prev !== x.m.id) a += G;
    if (!ueStart[x.m.id]) ueStart[x.m.id] = a;
    prev = x.m.id;
    const pad = Math.min(0.012, step * 0.12),
      a0 = a + pad,
      a1 = a + step - pad,
      rf = r0 + (r1 - r0) * Math.max(0.03, x.v);
    petals +=
      '<g class="rsp" style="--c:' + x.m.couleur + ";--d:" + i + '" onclick="chSheet(\'' + x.c.id + '\')"><title>' + esc(x.c.titre) + " · " + Math.round(x.v * 100) + " %</title>" +
      '<path class="rsb" d="' + wedge(r0, r1, a0, a1) + '"/>' +
      (x.v > 0 ? '<path class="rsf" d="' + wedge(r0, rf, a0, a1) + '"/>' : "") +
      (x.v >= 0.8 ? '<circle class="rsg" cx="' + pol(r1 + 6, (a0 + a1) / 2)[0].toFixed(1) + '" cy="' + pol(r1 + 6, (a0 + a1) / 2)[1].toFixed(1) + '" r="2.6"/>' : "") +
      "</g>";
    a += step;
    ueStart[x.m.id + ":e"] = a;
  });
  // arc de couleur de chaque UE, à l'extérieur
  mats.forEach((m) => {
    const a0 = ueStart[m.id],
      a1 = ueStart[m.id + ":e"];
    if (a0 == null) return;
    arcs += '<path d="' + wedge(r1 + 12, r1 + 15, a0, a1) + '" fill="' + m.couleur + '" opacity=".9"/>';
  });
  const avg = list.reduce((s, x) => s + x.v, 0) / N,
    done = list.filter((x) => x.v >= 0.8).length,
    st = list.filter((x) => x.started || x.v > 0).length;
  return (
    '<div class="prc rsc"><div class="prh"><b>Rosace de maîtrise</b><small class="m">Un pétale par chapitre : il se remplit à mesure que tu le maîtrises (QCM et flashcards). Touche un pétale pour ouvrir le chapitre.</small></div>' +
    '<div class="rsw"><svg viewBox="0 0 320 320" class="rss" role="img" aria-label="Rosace de maîtrise : ' + Math.round(avg * 100) + ' %">' +
    '<g class="rsz" fill="none" stroke="currentColor" stroke-width="1"><rect x="' + (cx - 24) + '" y="' + (cy - 24) + '" width="48" height="48"/><rect x="' + (cx - 24) + '" y="' + (cy - 24) + '" width="48" height="48" transform="rotate(45 ' + cx + " " + cy + ')"/></g>' +
    arcs + petals +
    '<text x="' + cx + '" y="' + (cy - 2) + '" class="rst1">' + Math.round(avg * 100) + '%</text><text x="' + cx + '" y="' + (cy + 16) + '" class="rst2">maîtrise</text></svg>' +
    '<div class="rsl"><div class="rsk"><b>' + done + "</b><small>chapitre" + (done > 1 ? "s" : "") + " maîtrisé" + (done > 1 ? "s" : "") + "</small></div><div class=\"rsk\"><b>" + st + "/" + N + "</b><small>commencés</small></div>" +
    mats.map((m) => {
      const xs = list.filter((x) => x.m.id === m.id),
        v = xs.reduce((s, x) => s + x.v, 0) / xs.length;
      return '<div class="rsu" style="--c:' + m.couleur + '"><i></i><span>' + esc(m.nom) + "</span><b>" + Math.round(v * 100) + " %</b></div>";
    }).join("") +
    "</div></div></div>"
  );
}
// mosaïque de l'année : une étoile par jour, plus elle est pleine plus tu as travaillé
function prHeat() {
  const weeks = innerWidth < 600 ? 26 : 53,
    today = new Date(day() + "T12:00"),
    start = new Date(today);
  start.setDate(start.getDate() - ((today.getDay() + 6) % 7) - (weeks - 1) * 7);
  const mx = Math.max(10, ...Object.values(S.act || {})),
    cell = 14,
    star = (x, y, s) => {
      const p = [];
      for (let k = 0; k < 16; k++) {
        const r = k % 2 ? s * 0.62 : s,
          an = (Math.PI / 8) * k;
        p.push((x + r * Math.cos(an)).toFixed(1) + "," + (y + r * Math.sin(an)).toFixed(1));
      }
      return p.join(" ");
    };
  let g = "",
    total = 0,
    active = 0,
    months = "",
    lastM = -1;
  for (let i = 0; i < weeks * 7; i++) {
    const dt = new Date(start);
    dt.setDate(start.getDate() + i);
    const k = dt.toLocaleDateString("sv"),
      v = (S.act || {})[k] || 0,
      fut = dt > today,
      w = Math.floor(i / 7),
      d = i % 7,
      x = w * cell + cell / 2,
      y = d * cell + cell / 2 + 14;
    if (d == 0 && dt.getMonth() != lastM && dt.getDate() <= 7 && w < weeks - 1) {
      lastM = dt.getMonth();
      months += '<text x="' + w * cell + '" y="9" class="rmm">' + dt.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "") + "</text>";
    }
    if (fut) continue;
    total += v;
    if (v) active++;
    const lv = v === 0 ? 0 : Math.min(4, 1 + Math.floor((v / mx) * 4));
    g += '<polygon class="rm' + lv + (k == day() ? " rmt" : "") + '" points="' + star(x, y, lv ? 5.2 + lv * 0.45 : 4.4) + '"><title>' + dShort(k) + " : " + v + " réponse" + (v > 1 ? "s" : "") + "</title></polygon>";
  }
  return (
    '<div class="prc rmc"><div class="prh"><b>Mosaïque de l’année</b><small class="m">' + active + (active > 1 ? " jours actifs" : " jour actif") + " · " + total.toLocaleString("fr-FR") + (total > 1 ? " réponses" : " réponse") + " en " + (weeks == 53 ? "un an" : "6 mois") + "</small></div>" +
    '<div class="rmw"><svg viewBox="0 0 ' + weeks * cell + " " + (7 * cell + 16) + '" class="rms">' + months + g + "</svg></div>" +
    '<div class="prhl"><small class="m">Moins</small><svg viewBox="0 0 90 14" width="90" height="14">' + [0, 1, 2, 3, 4].map((l) => '<polygon class="rm' + l + '" points="' + star(9 + l * 18, 7, l ? 5.2 + l * 0.45 : 4.4) + '"/>').join("") + '</svg><small class="m">Plus</small></div></div>'
  );
}
// la rosace prend place dans la page Progression, avant le profil par UE
if (typeof progPage == "function") {
  const _pp = progPage;
  progPage = function () {
    const h = _pp.apply(this, arguments),
      r = rosace();
    return r ? h.replace('<div class="pg2">', r + '<div class="pg2">') : h;
  };
}
