// ================= Accueil « widgets » : moins de texte, plus de visuel =================
if (typeof IC == "object" && !IC.play) IC.play = '<path class="df" d="M8 5.5v13l10.5-6.5z"/>';
function homeV2() {
  gelTick();
  const fl = flame(),
    d = dd(),
    o = d.o.slice(0, 3),
    nd = d.o.filter(([t, n]) => OBJ[t].v(d) >= n).length,
    all = d.o.length > 0 && nd === d.o.length,
    jr = S.exam ? Math.ceil((new Date(S.exam) - new Date(day())) / 864e5) : null,
    hr = new Date().getHours(),
    hi = (hr >= 18 || hr < 5 ? "Bonsoir" : hr < 12 ? "Bonjour" : "Bon après‑midi") + (S.name ? ", " + esc(S.name) : ""),
    empty = !S.chap.length && !S.qcm.length && !S.cards.length,
    ct = cardsToday(),
    qd = qcmDue().length,
    D = S.chap.length ? jPlan(14).days[0] : null,
    P = PL(),
    lc = S.courses.find((x) => x.id === S.lc),
    mix = typeof mixPlan == "function" ? mixPlan() : [],
    i = { v: 0 },
    st = (x) => ' style="--i:' + i.v++ + (x ? ";" + x : "") + '"';
  const top =
    '<div class="hwtop"><div class="hwtt"><small class="hwdate">' + dlab(day()) + '</small><h1 class="hwhi">' + hi + "</h1>" +
    '<p class="m">' +
    (empty
      ? "Bienvenue ! Ajoute tes premiers cours pour que je prépare tes journées."
      : all
        ? "Journée bouclée, ta flamme est sauvée"
        : d.o.length
          ? "Encore " + (d.o.length - nd) + " objectif" + (d.o.length - nd > 1 ? "s" : "") + " pour garder ta flamme."
          : "Rien d’obligatoire aujourd’hui.") +
    "</p></div>" +
    '<button class="hwfl" onclick="helpShow(\'obj\')" title="Jours d’affilée' + (S.gel && S.gel.has ? " · gel disponible" : "") + '"><span class="hwfi">' + icn("flame") + "</span><b>" + fl + "</b><small>jour" + (fl > 1 ? "s" : "") + "</small>" +
    (S.gel && S.gel.has ? '<em title="Gel de flamme disponible" role="button" onclick="event.stopPropagation();helpShow(\'gel\')"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2M4 10.5l3.5-.5L6.3 6.6M20 13.5l-3.5.5 1.2 3.4M4 13.5l3.5.5-1.2 3.4M20 10.5l-3.5-.5 1.2-3.4"/></svg></em>' : "") + "</button></div>";
  const acc =
    SY.sb && !SY.user
      ? '<button class="hwacc" onclick="profGo(\'compte\')">' + icn("cloud") + "<span><b>Sauvegarde ton travail</b><small>Connecte-toi pour tout retrouver sur ton iPhone et ton PC.</small></span>" + icn("chev") + "</button>"
      : "";
  if (empty)
    return (
      '<div class="hw">' + top + acc +
      '<div class="hwg"><button class="hwm hw2"' + st() + " onclick=\"go('add');R={add:'mat'};render()\"><span class=\"hwmk\">Pour commencer</span><b>Ajoute ta première UE</b><small>Puis tes chapitres, livrets, QCM et flashcards, à la main ou par import JSON.</small><span class=\"hwplay\">" + icn("plus") + "</span></button>" +
      "<button class=\"hws\"" + st("--k:#30b0c7") + " onclick=\"go('add');R={add:'json'};render()\"><span class=\"hwsi\">" + icn("file") + "</span><b>JSON</b><small>Importer un fichier</small></button>" +
      "<button class=\"hws\"" + st("--k:#bf5af2") + " onclick=\"tutoStart(1)\"><span class=\"hwsi\">" + icn("spark") + "</span><b>Visite</b><small>Découvrir l’app</small></button></div></div>"
    );
  // anneaux des objectifs
  const R0 = 46,
    W = 11,
    COL = ["#ff375f", "#30d158", "#0a84ff"],
    rings = o
      .map(([t, n], k) => {
        const v = Math.min(OBJ[t].v(d) || 0, n),
          p = n ? v / n : 0,
          r = R0 - k * (W + 3),
          C = 2 * Math.PI * r;
        return (
          '<circle cx="56" cy="56" r="' + r + '" fill="none" stroke="' + COL[k] + '" stroke-opacity=".2" stroke-width="' + W + '"/>' +
          '<circle cx="56" cy="56" r="' + r + '" fill="none" stroke="' + COL[k] + '" stroke-width="' + W + '" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - p) + '" transform="rotate(-90 56 56)" class="prra"/>'
        );
      })
      .join("");
  const ringW = o.length
    ? '<div class="hwr hw2"' + st() + '><svg viewBox="0 0 112 112" class="hwrs" aria-hidden="true">' + rings + '</svg><div class="hwrl"><span class="hwmk">Objectifs du jour · ' + nd + "/" + d.o.length + " " + helpBtn("obj") + "</span>" +
      o
        .map(([t, n], k) => {
          const v = Math.min(OBJ[t].v(d) || 0, n);
          return '<button onclick="' + OBJ[t].go + '"><i style="background:' + COL[k] + '"></i><span>' + esc(OBJ[t].l(n)) + "</span><b>" + (v >= n ? "✓" : v + "/" + n) + "</b></button>";
        })
        .join("") +
      "</div></div>"
    : "";
  // séance du jour (« Ce soir » après 18 h) : tout s'enchaîne en un geste, un seul bilan à la fin
  const mixN = mix.reduce((t, s) => t + s.n, 0),
    sd = soirH() && typeof soirOk == "function" && soirOk() ? S.soirD : null,
    sdq = sd && sd.res.find((r) => r.k == "qcm"),
    sdc = sd && sd.res.find((r) => r.k == "cards"),
    mixW = sd
      ? '<button class="hwm hw2 soirw done"' + st() + ' onclick="soirAgain()"><span class="hwmk">' + icn("check") + " Fait · " + sd.min + " min</span><b>Séance terminée</b><small>" +
        [sdc ? sdc.ok + "/" + sdc.n + " cartes" : "", sdq ? String(sdq.s).replace(".", ",") + "/20 en QCM" : ""].filter(Boolean).join(" · ") + "</small></button>"
      : mixN
      ? '<button class="hwm hw2' + (soirH() ? " soirw" : "") + '"' + st() + ' onclick="mixStart()"><span class="hwmk">' + (soirH() ? "Ce soir" : "Séance du jour") + " · " + mixMin(mix) + " min</span><b>" +
        mixLab(mix) + "</b><small>Tout s’enchaîne, un seul bilan</small>" + obSvg("stopwatch") + "<span class=\"hwplay\">" + icn("play") + "</span></button>"
      : '<div class="hwm hw2 done"' + st() + '><span class="hwmk">' + (soirH() ? "Ce soir" : "Séance du jour") + "</span><b>Tout est à jour</b><small>Profites-en pour avancer un chapitre.</small>" + obSvg("calcheck") + "</div>";
  const small = (n, l, ic, fn, k) =>
    '<button class="hws"' + st("--k:" + k) + ' onclick="' + fn + '"' + (n ? "" : " disabled") + '><span class="hwsi">' + icn(ic) + "</span><b>" + n + "</b><small>" + l + "</small></button>";
  // quatre tuiles, chacune avec son propre dessin
  const nC = ct.all.length,
    qT = S.qcm.length,
    nE = S.err.length,
    ex = S.exam ? new Date(S.exam + "T12:00") : null;
  const tiles =
    '<button class="hx hxc"' + st() + " onclick=\"go('cards');R.f='';R.due=true;render()\"" + (nC ? "" : " disabled") + '><span class="hxk">Flashcards</span><b class="hxn" data-n="' + nC + '">' + nC + "</b><small>" + (nC ? "carte" + (nC > 1 ? "s" : "") + " à revoir · <span class=\"nw\">≈ " + Math.max(1, Math.round(nC * 0.25)) + " min</span>" : "Tout est révisé") + '</small><span class="hxcs" aria-hidden="true"><i></i><i></i><i>' + icn("cards") + "</i></span></button>" +
    '<button class="hx hxq"' + st() + ' onclick="qs(\'due\')"' + (qd ? "" : " disabled") + '><span class="hxk">QCM à revoir</span><b class="hxn" data-n="' + qd + '">' + qd + "</b><small>sur " + qT + " question" + (qT > 1 ? "s" : "") + '</small><span class="hxqg" aria-hidden="true">' +
    [...Array(12)].map((_, k) => "<i" + (k < Math.min(12, Math.ceil((qd / Math.max(1, qT)) * 12)) && qd ? ' class="on"' : "") + "></i>").join("") + "</span></button>" +
    '<button class="hx hxe"' + st() + ' onclick="errGo()"' + (nE ? "" : " disabled") + '><span class="hxsp" aria-hidden="true">' + "<i></i>".repeat(6) + '</span><span class="hxk">Carnet d’erreurs</span><b class="hxn" data-n="' + nE + '">' + nE + "</b><small>" + (nE ? "erreur" + (nE > 1 ? "s" : "") + " à corriger" : "Carnet vide, bravo") + "</small></button>" +
    (jr !== null && jr >= 0
      ? '<button class="hx hxj"' + st() + ' onclick="go(\'conc\')"><span class="hxjt">' + ex.toLocaleDateString("fr-FR", { month: "short", year: "numeric" }).replace(".", "") + '</span><span class="hxjr" aria-hidden="true"><i></i><i></i></span><b class="hxn" data-n="' + jr + '">' + (jr || "J") + "</b><small>" + (jr ? "jour" + (jr > 1 ? "s" : "") + " avant le concours" : "C’est le jour J !") + "</small></button>"
      : '<button class="hx hxj"' + st() + ' onclick="profGo(\'reg\')"><span class="hxjt">Concours</span><b>?</b><small>Ajoute la date</small></button>');
  const resume = lc
    ? '<button class="hwres hw2"' + st("--k:" + mof(lc).couleur) + " onclick=\"go('cours');R={id:'" + lc.id + "'};render()\"><span class=\"hwbk\">" + obSvg("openbook") +
      "</span><span class=\"hwrt\"><span class=\"hwmk\">Reprendre la lecture</span><b>" + esc(lc.titre) + "</b><small>" + esc(mof(lc).nom || "") + (CH(lc.ch) ? " · " + esc(CH(lc.ch).titre) : "") + "</small></span><span class=\"hwgo\">" + icn("play") + "</span></button>"
    : "";
  return (
    '<div class="hw">' + top +
    // le soir, la séance en un geste passe avant le bilan de la journée
    (mixW && soirH() && (mixN || sd)
      ? acc + '<div class="hwg hwg1">' + mixW + "</div>" + '<div class="hwg">' + ringW + tiles + resume + "</div>"
      : acc + '<div class="hwg">' + mixW + ringW + tiles + resume + "</div>") +
    (D
      ? '<div class="hwsec"><h3>Au programme aujourd’hui ' + helpBtn("j") + '</h3><button class="lnk" onclick="go(\'plan\')">Planning ›</button></div><div class="c hwplan">' + jToday() +
        '<small class="m">≈ ' + fmtM(D.min) + " de chapitres prévus sur " + fmtM(P.cap) + " disponibles</small></div>" +
        '<div class="hwsec"><h3>Cette semaine</h3></div>' + jWeek()
      : "") +
    "</div>"
  );
}
