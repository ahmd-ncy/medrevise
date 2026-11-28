// ===== Pages secondaires : en-tête soigné, retour, onglets d'ajout en tuiles =====
const SP_INFO = {
  add: ["plus", "#0a84ff", "Créer", "Ajouter du contenu", "Un QCM, une flashcard, un livret, ou tout un dossier importé d’un coup."],
  gerer: ["edit", "#5e5ce6", "Organiser", "Gérer", "Renomme, déplace ou supprime tes UE, chapitres, QCM et cartes."],
  reg: ["gear", "#8e8e93", "Profil", "Réglages", "Concours, objectifs, méthode des J, flashcards et barème."],
  don: ["cloud", "#30b0c7", "Profil", "Données et sauvegarde", "Exporter, importer ou repartir de zéro. Ton compte sauvegarde tout automatiquement."],
  cal: ["cal", "#ff9f0a", "Profil", "Calendrier", "Ton historique de travail jour par jour."],
  aide: ["bulb", "#ffd60a", "Profil", "Aide", "Comment marche chaque partie de MedRevise."],
  compte: ["user", "#30d158", "Profil", "Compte", "Connexion, synchronisation entre tes appareils et sécurité."],
  moi: ["edit", "#ff375f", "Profil", "Modifier le profil", "Ton prénom, ta photo, ta filière et ta fac."],
  admin: ["user", "#bf5af2", "Administration", "Membres", "Invitations, membres et progression de chacun."],
};
const SP_ADD_IC = { QCM: ["exam", "#bf5af2"], Flashcard: ["cards", "#ff9f0a"], "Import depuis Claude": ["spark", "#d97757"], "Importer un dossier": ["upload", "#30b0c7"], "Schéma à trous": ["image", "#30d158"], Livret: ["book", "#0a84ff"], Chapitre: ["file", "#5e5ce6"], UE: ["star", "#ff375f"], Gérer: ["edit", "#8e8e93"] };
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
