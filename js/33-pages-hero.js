// ================= Un en-tête qui a son propre caractère pour chaque page =================
// Flashcards : un paquet de cartes · QCM : la copie d'examen · Erreurs : le carnet · Planning : le compte à rebours
// cartes de mode QCM : chaque mode est un objet (fiche cochée, copie notée, pastilles V/F)
const QEXI = {
  // fiche de QCM, une case cochée
  train: '<span class="qexi" aria-hidden="true"><svg viewBox="0 0 64 64"><rect x="11" y="6" width="42" height="52" rx="6" fill="#fff"/><rect x="17" y="15" width="10" height="10" rx="2.500" fill="#1fbf75"/><path d="M19.500 20l2.200 2.200 4-4.400" stroke="#fff" stroke-width="2.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="31" y="18" width="16" height="4" rx="2" fill="#cfd5dc"/><rect x="17" y="30" width="10" height="10" rx="2.500" fill="none" stroke="#c7ccd3" stroke-width="2"/><rect x="31" y="33" width="13" height="4" rx="2" fill="#e1e5e9"/><rect x="17" y="45" width="10" height="10" rx="2.500" fill="none" stroke="#c7ccd3" stroke-width="2"/><rect x="31" y="48" width="15" height="4" rx="2" fill="#e1e5e9"/></svg></span>',
  // copie d'examen, note entourée au stylo rouge
  exam: '<span class="qexi" aria-hidden="true"><svg viewBox="0 0 64 64"><rect x="9" y="5" width="44" height="54" rx="4" fill="#fbf8f0"/><path d="M16 5v54" stroke="rgba(229,72,77,.55)" stroke-width="1.300"/><path d="M19 15h28M19 22h28M19 50h28M19 56h18" stroke="rgba(10,132,255,.2)" stroke-width="1.300"/><path d="M15 36c-1-9 9-15 20-15 11 0 19 5 18 13-1 9-10 13-21 12-9-1-17-4-16-11" stroke="#e5352b" stroke-width="2.400" fill="none" stroke-linecap="round"/><text x="34" y="40" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="700" font-size="15" fill="#e5352b">16/20</text></svg></span>',
  // deux tampons sur une feuille
  vf: '<span class="qexi" aria-hidden="true"><svg viewBox="0 0 64 64"><rect x="7" y="9" width="50" height="46" rx="6" fill="#fff"/><g transform="rotate(-10 23 28)"><rect x="11" y="16" width="24" height="22" rx="5" fill="none" stroke="#1f9d48" stroke-width="2.600" stroke-dasharray="4 2"/><text x="23" y="33.500" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="17" fill="#1f9d48">V</text></g><g transform="rotate(9 41 38)"><rect x="29" y="27" width="24" height="22" rx="5" fill="rgba(255,255,255,.7)" stroke="#e5352b" stroke-width="2.600" stroke-dasharray="4 2"/><text x="41" y="44.500" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="17" fill="#e5352b">F</text></g></svg></span>',
};
function pageHero(t) {
  const pl = (n, a, b) => n + " " + (n > 1 ? b : a);
  if (t == "cards") {
    const ct = cardsToday(),
      n = ct.all.length,
      min = Math.max(1, Math.round(n * 0.25));
    return (
      '<div class="fdk"><div class="fdkt"><span class="fdkk">Flashcards ' + helpBtn("fsrs") + "</span>" +
      "<h1>" + (n ? pl(n, "carte", "cartes") + " pour aujourd’hui" : "Tout est révisé ✓") + "</h1>" +
      "<p>" + (n ? pl(ct.rev.length, "à revoir", "à revoir") + " · " + pl(ct.nw.length, "nouvelle", "nouvelles") + " · environ " + min + " min" : "Reviens demain, ou révise toutes les cartes d’un sujet ci-dessous.") + "</p>" +
      (n ? '<button class="fdkgo" onclick="R.f=\'\';R.due=true;start(\'cards\',cardsToday(pick(\'cards\')).all)">' + icn("play") + " Réviser · " + pl(n, "carte", "cartes") + "</button>" : "") +
      '</div><div class="fdks" aria-hidden="true"><i></i><i></i><div class="fdkc"><small>Question</small><b>' + (n || "✓") + "</b><em>" + (n ? "à retourner" : "à jour") + "</em></div></div></div>"
    );
  }
  if (t == "qcm") {
    const st = stats(),
      qd = qcmDue().length,
      m = R.mode || "train",
      MO = [
        ["train", "grad", "Entraînement", "Correction après chaque question"],
        ["exam", "exam", "Examen blanc", "Note /20 et correction à la fin"],
        ["vf", "check", "Vrai ou faux", "Chaque proposition jugée seule"],
      ];
    return (
      '<div class="qex"><div class="qexh"><div><span class="qexk">Épreuve de QCM</span><h1>' + (S.qcm.length ? pl(S.qcm.length, "question", "questions") + " à ta disposition" : "Aucun QCM pour l’instant") + "</h1>" +
      "<p>" + (!S.qcm.length ? "Importe ou écris tes premières questions pour commencer." : (qd ? pl(qd, "question à revoir", "questions à revoir") + " aujourd’hui · " : "") + (st.n ? st.n.toLocaleString("fr-FR") + " réponse" + (st.n > 1 ? "s" : "") : "Aucune réponse pour l’instant")) + "</p>" + (S.qcm.length ? '<button class="qexgo" onclick="start(&#39;qcm&#39;)">' + icn("play") + " Lancer la session</button>" : "") + "</div>" +
      (S.qcm.length ? "" : '<i hidden>') + '<div class="qexs" title="Ta moyenne"><b>' + String(st.moy).replace(".", ",") + "</b><small>/20</small></div>" + (S.qcm.length ? "" : "</i>") + "</div>" +
      (S.qcm.length ? '<div class="qexm">' : '<div class="qexm" hidden>') +
      MO.map((x) => '<button class="qx' + x[0] + (m == x[0] ? " on" : "") + '" onclick="cm(\'' + x[0] + "')\">" + (QEXI[x[0]] || icn(x[1])) + "<b>" + x[2] + "</b><small>" + x[3] + "</small></button>").join("") +
      "</div></div>"
    );
  }
  if (t == "err") {
    const n = S.err.length;
    return (
      '<div class="enb"><div class="enbr" aria-hidden="true">' + "<i></i>".repeat(7) + '</div><div class="enbt"><span class="enbk">Mon carnet ' + helpBtn("err") + "</span><h1>Carnet d’erreurs</h1>" +
      "<p>" + (n ? pl(n, "question ratée à reprendre", "questions ratées à reprendre") : "Aucune erreur en attente.") + "</p></div>" +
      '<div class="enbn"><b>' + n + "</b><small>à corriger</small></div></div>"
    );
  }
  if (t == "plan") {
    const ex = S.exam && S.exam >= day() ? S.exam : null,
      jr = ex ? Math.ceil((new Date(ex) - new Date(day())) / 864e5) : null,
      starts = Object.values(S.jm || {}).map((x) => x.j0).filter(Boolean).sort(),
      d0 = starts[0] || day(),
      span = ex ? Math.max(1, (new Date(ex) - new Date(d0)) / 864e5) : 1,
      p = ex ? Math.min(1, Math.max(0, (new Date(day()) - new Date(d0)) / 864e5 / span)) : 0,
      started = S.chap.filter((c) => S.jm[c.id]).length,
      D = S.chap.length ? jPlan(1).days[0] : null;
    const cal =
        '<div class="pchcal' + (ex ? "" : " no") + '" aria-hidden="true"><span>' +
        (ex ? new Date(ex + "T12:00").toLocaleDateString("fr-FR", { month: "short" }).replace(".", "") : "concours") +
        "</span><b>" + (ex ? new Date(ex + "T12:00").getDate() : "?") + "</b></div>",
      L = ["J0"].concat(JS().map((x) => "J" + x)),
      N = L.map(() => 0);
    Object.values(S.jm || {}).forEach((x) => N[Math.min(L.length - 1, x.k || 0)]++);
    return (
      '<section class="pch" aria-label="Mon planning">' +
      // 1) le concours : page d'éphéméride + compte à rebours (ou invitation à fixer la date)
      '<div class="pchtop">' + cal +
      '<div class="pchti">' +
      (ex
        ? '<span class="pchk">Mon planning</span><h1><b>' + (jr || "J") + "</b> " + (jr ? "jour" + (jr > 1 ? "s" : "") + " avant le concours" : "C’est le jour J") + "</h1>" +
          "<p>" + new Date(ex + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + "</p>"
        : '<h1>Mon planning</h1><p>Fixe la date du concours : le rythme s’adapte tout seul.</p>') +
      "</div></div>" +
      (ex
        ? '<div class="pchbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(p * 100) + '"><i style="width:' + Math.round(p * 100) + '%"></i></div>' +
          '<p class="pchs">' + Math.round(p * 100) + " % du chemin · " + started + "/" + S.chap.length + " chapitres commencés</p>"
        : '<button class="pchgo" onclick="profGo(\'reg\')">' + icn("cal") + " Fixer la date du concours</button>") +
      // 2) la méthode des J : où en sont les chapitres
      '<div class="pchj"><span class="pchk">Méthode des J ' + helpBtn("j") + "</span>" +
      '<ol aria-label="Chapitres à chaque étape de la méthode des J">' +
      L.map((j, i) => "<li" + (N[i] ? ' class="on"' : "") + "><b>" + j + "</b><small>" + (N[i] ? N[i] + " chap." : "–") + "</small></li>").join("") +
      "</ol></div>" +
      // 3) aujourd'hui
      (D
        ? '<div class="pchd"><span>Aujourd’hui</span><b>' + D.neu.length + "</b> nouveau" + (D.neu.length > 1 ? "x" : "") + "<b>" + D.rev.length + "</b> rappel" + (D.rev.length > 1 ? "s" : "") +
          (ex ? '<button class="pchc" onclick="go(\'conc\')">' + icn("exam") + " Préparer le concours</button>" : "") + "</div>"
        : "") +
      "</section>"
    );
  }
  return null;
}
