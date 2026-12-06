// ================= Un en-tête qui a son propre caractère pour chaque page =================
// Flashcards : un paquet de cartes · QCM : la copie d'examen · Erreurs : le carnet · Planning : le compte à rebours
// cartes de mode QCM : chaque mode est un objet (fiche cochée, copie notée, pastilles V/F)
const QEXI = {
  train: '<span class="qexi" aria-hidden="true"><svg viewBox="0 0 64 64"><rect x="10" y="8" width="44" height="50" rx="6" fill="#fff" stroke="#30b955" stroke-width="2"/><rect x="17" y="17" width="10" height="10" rx="2.5" fill="#30d158"/><path d="M19.5 22l2.2 2.2 4-4.4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="31" y="20" width="16" height="4" rx="2" fill="#d6dbe1"/><rect x="17" y="32" width="10" height="10" rx="2.5" fill="none" stroke="#c7ccd3" stroke-width="2"/><rect x="31" y="35" width="13" height="4" rx="2" fill="#e3e6ea"/><rect x="17" y="47" width="10" height="4" rx="2" fill="#e3e6ea"/><rect x="31" y="47" width="15" height="4" rx="2" fill="#e3e6ea"/></svg></span>',
  exam: '<span class="qexi" aria-hidden="true"><svg viewBox="0 0 64 64"><path d="M10 34c0-12 9-22 22-22 12 0 22 8 22 20 0 13-10 21-23 21C18 53 9 45 11 33" stroke="#ff3b30" stroke-width="2.6" fill="none" stroke-linecap="round"/><text x="32" y="40" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="700" font-size="19" fill="#ff3b30">/20</text></svg></span>',
  vf: '<span class="qexi" aria-hidden="true"><svg viewBox="0 0 64 64"><g transform="rotate(-10 22 26)"><rect x="6" y="11" width="32" height="30" rx="6" fill="none" stroke="#1f9d48" stroke-width="3" stroke-dasharray="5 2.200"/><text x="22" y="35" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="22" fill="#1f9d48">V</text></g><g transform="rotate(8 42 40)"><rect x="26" y="25" width="32" height="30" rx="6" fill="rgba(255,255,255,.6)" stroke="#e5352b" stroke-width="3" stroke-dasharray="5 2.200"/><text x="42" y="49" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="22" fill="#e5352b">F</text></g></svg></span>',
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
      "<p>" + (!S.qcm.length ? "Importe ou écris tes premières questions pour commencer." : (qd ? pl(qd, "question à revoir", "questions à revoir") + " aujourd’hui · " : "") + (st.n ? "moyenne " + String(st.moy).replace(".", ",") + "/20 sur " + st.n + " réponse" + (st.n > 1 ? "s" : "") : "Aucune réponse pour l’instant")) + "</p></div>" +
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
    return (
      '<div class="pcd">' +
      // page d'éphéméride : le jour du concours, ou un « ? » tant que la date manque
      '<div class="pcdcal' + (ex ? "" : " no") + '" aria-hidden="true"><i class="pcdcr"></i><span>' + (ex ? new Date(ex + "T12:00").toLocaleDateString("fr-FR", { month: "short" }).replace(".", "") : "concours") + "</span><b>" + (ex ? new Date(ex + "T12:00").getDate() : "?") + "</b></div>" +
      '<div class="pcdt"><span class="pcdk">Méthode des J ' + helpBtn("j") + "</span>" +
      (ex
        ? '<div class="pcdn"><b>' + (jr ? jr : "J") + "</b><span>" + (jr ? "jour" + (jr > 1 ? "s" : "") + "<br>avant le concours" : "C’est le jour J,<br>courage !") + "</span></div>" +
          "<p>" + new Date(ex + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + "</p>" +
          '<div class="pcdb"><i style="width:' + Math.round(p * 100) + '%"></i></div><small>' + Math.round(p * 100) + " % du chemin parcouru · " + started + "/" + S.chap.length + " chapitres commencés</small>" + '<button class="pcdgo" onclick="go(\'conc\')">' + icn("exam") + " Préparer le concours</button>"
        : '<h1>Ton planning</h1><p>Ajoute la date de ton concours pour voir le compte à rebours.</p><button class="b" onclick="profGo(\'reg\')">Régler la date</button>') +
      // la méthode en un coup d'œil : les rappels J0 → J30
      (() => {
        const L = ["J0"].concat(JS().map((x) => "J" + x)),
          N = L.map(() => 0);
        Object.values(S.jm || {}).forEach((x) => N[Math.min(L.length - 1, x.k || 0)]++);
        return '<div class="pcdj" aria-label="Où en sont tes chapitres dans la méthode des J">' + L.map((j, i) => "<i" + (N[i] ? ' class="on"' : "") + "><b>" + j + "</b><small>" + (N[i] ? N[i] + " chap." : "") + "</small></i>").join("") + "</div>";
      })() +
      "</div>" +
      (D ? '<div class="pcdd"><small>Aujourd’hui</small><b>' + D.neu.length + "</b><span>nouveau" + (D.neu.length > 1 ? "x" : "") + "</span><b>" + D.rev.length + "</b><span>rappel" + (D.rev.length > 1 ? "s" : "") + "</span></div>" : "") +
      "</div>"
    );
  }
  return null;
}
