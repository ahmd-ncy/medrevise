// ===== Pages secondaires : en-tête soigné, retour, onglets d'ajout en tuiles =====
const SP_INFO = {
  add: ["plus", "#0a84ff", "Créer", "Ajouter du contenu", "QCM, flashcards, livrets ou dossier complet."],
  gerer: ["edit", "#8e8e93", "Organiser", "Gérer", "Renomme, déplace ou supprime ton contenu."],
  reg: ["gear", "#8e8e93", "Profil", "Réglages", "Concours, objectifs, flashcards et barème."],
  don: ["cloud", "#30d158", "Profil", "Données et sauvegarde", "Exporter, importer ou repartir de zéro."],
  cal: ["cal", "#ff9f0a", "Profil", "Calendrier", "Ton historique de travail jour par jour."],
  aide: ["bulb", "#8e8e93", "Profil", "Aide", "Comment marche chaque partie de MedRevise."],
  compte: ["user", "#0a84ff", "Profil", "Compte", "Connexion, synchronisation et sécurité."],
  moi: ["edit", "#0a84ff", "Profil", "Modifier le profil", "Prénom, photo, filière et fac."],
};
// palette réduite à 4 teintes (bleu : structure, violet : QCM, orange : mémorisation, vert : import), gris pour Gérer
const SP_ADD_IC = { QCM: ["exam", "#bf5af2"], Flashcard: ["cards", "#ff9f0a"], "Import depuis Claude": ["spark", "#30d158"], "Importer un dossier": ["upload", "#30d158"], "Schéma à trous": ["image", "#ff9f0a"], Livret: ["book", "#0a84ff"], Chapitre: ["file", "#0a84ff"], UE: ["star", "#0a84ff"], Gérer: ["edit", "#8e8e93"] };
function spEnhance() {
  const app = $("app");
  if (!app || R.run) return;
  let key = null;
  if (tab == "add") key = R.add == "gerer" || R.add == "manage" ? "gerer" : "add";
  else if (tab == "data") key = "don";
  else if (tab == "prof" && SP_INFO[R.ps] && R.ps != "app" && R.ps != "progres") key = R.ps;
  else if (tab == "admin") key = "admin";
  if (!key) return;
  const h = [...app.children].slice(0, 3).find((e) => /^H[12]$/.test(e.tagName));
  if (!h || app.querySelector(".sph")) return;
  const [ic, col, kick, title, desc] = SP_INFO[key];
  const hero = document.createElement("div");
  hero.className = "sph";
  hero.style.setProperty("--k", col);
  hero.innerHTML = '<span class="sphi">' + icn(ic) + "</span><div><small>" + kick + "</small><h1>" + (key == "gerer" || key == "add" ? title : esc(h.textContent.trim()) || title) + "</h1><p>" + desc + '</p></div><svg class="sphz" viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2"><rect x="30" y="30" width="60" height="60"/><rect x="30" y="30" width="60" height="60" transform="rotate(45 60 60)"/><circle cx="60" cy="60" r="16"/></g></svg>';
  h.replaceWith(hero);
  // bouton retour en pilule
  const back = app.querySelector(":scope > button.b:first-child");
  if (back && /←/.test(back.textContent)) back.classList.add("spback");
  // onglets de la page Ajouter en tuiles
  if (key == "add" || key == "gerer") {
    const row = hero.nextElementSibling;
    if (row && row.classList.contains("r") && row.querySelectorAll("button.b").length > 4) {
      row.classList.add("spadd");
      row.querySelectorAll("button.b").forEach((b) => {
        const t = b.textContent.trim(),
          m = SP_ADD_IC[t] || ["plus", "#8e8e93"];
        b.style.setProperty("--k", m[1]);
        b.innerHTML = "<span>" + icn(m[0]) + "</span>" + esc(t);
      });
    }
  }
}
if (typeof render == "function") {
  const _rsp = render;
  render = function () {
    const r = _rsp.apply(this, arguments);
    try {
      spEnhance();
    } catch (e) {}
    return r;
  };
}
// lien d'évitement clavier vers le contenu
if (!document.querySelector(".skipl")) {
  const a = document.createElement("a");
  a.className = "skipl";
  a.href = "#app";
  a.textContent = "Aller au contenu";
  a.onclick = (e) => {
    e.preventDefault();
    const m = $("app");
    m.setAttribute("tabindex", "-1");
    m.focus();
  };
  document.body.prepend(a);
}
let OBO = 0; // liste « Bien démarrer » dépliée à la main
// ---- bien démarrer : liste d'étapes pour un nouveau membre, sur l'accueil ----
function obSteps() {
  return [
    ["cal", "Fixe la date de ton concours", "Pour le compte à rebours et le planning", !!S.exam, "go('prof');R.ps='reg';render();scrollTo(0,0)"],
    ["star", "Crée ta première UE", "Anatomie, Biochimie… avec sa couleur", S.mat.length > 0, "go('add');R={add:'mat'};render()"],
    ["file", "Ajoute un chapitre", "Le planning de la méthode des J part de là", S.chap.length > 0, "go('add');R={add:'chap'};render()"],
    ["book", "Ajoute un livret ou importe un dossier", "Ton cours, tes QCM et tes flashcards", S.courses.length + S.qcm.length + S.cards.length > 0, "go('add');R={add:'dossier'};render()"],
    ["spark", "Choisis ton thème", "Couleurs, motif, police", !!S.th && S.th != "bleu" || !!S.accx || !!S.obth, "S.obth=1;go('prof');R.ps='app';render();scrollTo(0,0)"],
  ];
}
function obCard() {
  if (S.obx) return "";
  const st = obSteps(),
    done = st.filter((s) => s[3]).length;
  if (done == st.length) return "";
  // journée bouclée le soir : rien d'autre que ce qui sert à 22 h
  if (typeof soirH == "function" && soirH() && (S.days || []).includes(day())) return "";
  // le soir, la liste est repliée sur une ligne pour laisser la place à la séance ; un toucher la déplie
  // repliée aussi dès 3 étapes faites : il ne reste presque rien
  const fold = ((typeof soirH == "function" && soirH()) || done >= 3) && !OBO;
  return (
    '<div class="obc' + (fold ? " obf" : "") + '"><div class="obch"' + (fold ? ' role="button" tabindex="0" onclick="OBO=1;render()"' : "") + '><div><small>Bien démarrer</small><b>' + (done ? "Encore " + (st.length - done) + " étape" + (st.length - done > 1 ? "s" : "") : "Prépare ton espace en 5 étapes") + '</b></div><span class="obr" style="--p:' + Math.round((done / st.length) * 100) + '"><i>' + done + "/" + st.length + '</i></span><button class="netx" onclick="event.stopPropagation();S.obx=1;save();render()" aria-label="Masquer">✕</button></div>' +
    (fold ? "" : st.map((s, i) => '<button class="obs' + (s[3] ? " ok" : "") + '" onclick="' + s[4] + '"><span>' + (s[3] ? icn("check") : icn(s[0])) + "</span><div><b>" + s[1] + "</b><small>" + s[2] + "</small></div>" + (s[3] ? "" : icn("chev")) + "</button>").join("")) +
    "</div>"
  );
}
if (typeof render == "function") {
  const _rob = render;
  render = function () {
    const r = _rob.apply(this, arguments);
    try {
      if (tab == "home" && !R.run && !document.querySelector(".obc")) {
        const h = obCard(),
          top = document.querySelector("#app .hwtop");
        if (h && top) top.insertAdjacentHTML("afterend", h);
      }
    } catch (e) {}
    return r;
  };
}
