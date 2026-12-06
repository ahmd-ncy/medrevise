// ===== Bannières des pages Cours et Glossaire, sur le modèle de celles des flashcards / QCM / erreurs =====
function coursHero() {
  const lc = S.courses.find((x) => x.id === S.lc),
    nl = S.courses.length,
    mins = S.courses.reduce((a, x) => a + (x.pdf && !x.texte ? 10 : Math.max(1, Math.round((x.texte || "").split(/\s+/).length / 200))), 0),
    st = S.chap.filter((c) => S.jm && S.jm[c.id]).length,
    m = lc ? mof(lc) : null,
    pl = (n, a, b) => n.toLocaleString("fr-FR") + " " + (n > 1 ? b : a),
    short = (t) => (t.length > 34 ? t.slice(0, 32).trim() + "…" : t);
  return (
    '<div class="pbn pbc"><div class="pbnt"><span class="pbnk">Livrets</span>' +
    "<h1>" + (nl ? pl(nl, "livret", "livrets") + " dans ta bibliothèque" : "Ta bibliothèque est vide") + "</h1>" +
    "<p>" + (nl ? pl(S.chap.length, "chapitre", "chapitres") + " · " + pl(st, "commencé", "commencés") + " · environ " + (mins >= 60 ? Math.round(mins / 60) + " h" : mins + " min") + " de lecture" : "Ajoute un livret ou importe un dossier de cours pour commencer.") + "</p>" +
    (lc
      ? '<button class="pbngo" onclick="R={id:\'' + lc.id + "'};render();scrollTo(0,0)\">" + icn("play") + ' Reprendre<span class="pbnl">« ' + esc(short(lc.titre)) + " »</span><span class=\"pbns2\">la lecture</span></button>"
      : nl
        ? '<button class="pbngo" onclick="($(\'lst\')||document.querySelector(\'#app details.ue\')).scrollIntoView({behavior:\'smooth\'})">' + icn("book") + " Ouvrir un livret</button>"
        : '<button class="pbngo" onclick="go(\'add\');R={add:\'dossier\'};render()">' + icn("plus") + " Ajouter mes cours</button>") +
    (typeof offBar == "function" ? offBar() : "") +
    '</div><div class="pbns" aria-hidden="true"><i></i><i></i><div class="pbnc"' + (m ? ' style="--sc:' + m.couleur + '"' : "") + "><small>Mes cours</small><b>" + S.chap.length + "</b><em>chapitre" + (S.chap.length > 1 ? "s" : "") + "</em></div></div></div>"
  );
}
function gloHero(all, nCours, w) {
  const favs = (S.glof || []).length,
    hard = (S.glod || []).length,
    wn = w ? esc(w.n).replace(/'/g, "\\'") : "";
  return (
    '<div class="pbn pbg"><div class="pbnt"><span class="pbnk">Glossaire</span>' +
    "<h1>" + nCours.toLocaleString("fr-FR") + " terme" + (nCours > 1 ? "s" : "") + " à connaître</h1>" +
    "<p>" + (favs ? favs + " favori" + (favs > 1 ? "s" : "") + " · " : "") + (hard ? hard + " difficile" + (hard > 1 ? "s" : "") + " · " : "") + "tirés de tes cours, de tes flashcards" + (typeof ATL == "object" && ATL.noms && atlasOk() ? " et de tes atlas" : "") + "</p>" +
    '<div class="pbnb"><button class="pbngo" onclick="gloQuiz()">' + icn("play") + ' Quiz des définitions</button><button class="pbn2" onclick="gloEdit()">' + icn("plus") + " Ajouter un terme</button></div>" +
    "</div>" +
    (w
      ? '<button class="pbns pbnw" onclick="gloSheet(\'' + wn + '\')" aria-label="Mot du jour : ' + esc(w.t) + '"><i></i><i></i><div class="pbnc"><small>Mot du jour</small><b>' + esc(w.t) + "</b><em>" + esc(w.d.slice(0, 70)) + (w.d.length > 70 ? "…" : "") + "</em></div></button>"
      : '<div class="pbns" aria-hidden="true"><i></i><i></i><div class="pbnc"><small>Glossaire</small><b>A–Z</b><em>à explorer</em></div></div>') +
    "</div>" +
    '<div class="glhs pbsr">' + icn("search") + '<input id="glq" type="search" placeholder="Chercher un terme…" value="' + esc(R.gq || "") + '" oninput="R.gq=this.value;clearTimeout(window.GLT);window.GLT=setTimeout(()=>{render();const i=$(\'glq\');i.focus();i.setSelectionRange(i.value.length,i.value.length)},180)" autocomplete="off"></div>'
  );
}
