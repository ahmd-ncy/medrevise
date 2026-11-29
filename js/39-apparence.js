// ================= Système d'apparence unique =================
// Un thème = une couleur d'accent + une teinte de fond (clair et sombre). Tout le reste en découle :
// surfaces, bordures, textes, halos, motif zellige. Les couleurs de contenu restent fixes partout
// (flashcards orange, QCM violet, erreurs rouge, couleurs des UE) pour qu'on reconnaisse chaque chose.
const THM = [
  ["bleu", "Bleu", "#0a84ff", "#5e5ce6", "#eef3fb", "#0c1424"],
  ["vert", "Vert sapin", "#2e9d6a", "#30b0c7", "#eef5f0", "#0d1712"],
  ["turquoise", "Lagon", "#0fa3b1", "#30d158", "#ecf6f7", "#0a181c"],
  ["violet", "Améthyste", "#8b5cf6", "#ec4899", "#f3f0fb", "#14111f"],
  ["rose", "Framboise", "#e0457b", "#bf5af2", "#fbf1f5", "#1a1016"],
  ["ambre", "Ambre", "#c27a2c", "#e0573a", "#f6f1e8", "#17130e"],
  ["graphite", "Graphite", "#7c8aa5", "#0a84ff", "#f2f3f5", "#131416"],
  ["contraste", "Contraste élevé", "#0050d8", "#7a00d8", "#ffffff", "#000000"],
];
const THM_FONTS = [
  ["inter", "Moderne"],
  ["nunito", "Arrondie"],
  ["serif", "Classique"],
  ["lisible", "Très lisible"],
];
const hx2 = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)),
  mixH = (a, b, t) => "#" + hx2(a).map((v, i) => Math.round(v + (hx2(b)[i] - v) * t).toString(16).padStart(2, "0")).join("");
function thCur() {
  return THM.find((x) => x[0] == S.th) || THM[0];
}
function applyLook() {
  const h = document.documentElement,
    st = h.style,
    m = S.mode || "auto",
    dark = isDark(),
    t = thCur(),
    hc = t[0] == "contraste",
    acc = S.accx || t[2],
    bg = dark ? t[5] : t[4];
  if (m == "auto") h.removeAttribute("data-theme");
  else h.dataset.theme = m;
  // surfaces opaques, bien détachées du fond
  const card = dark ? (hc ? "#111111" : mixH(bg, "#ffffff", 0.075)) : "#ffffff",
    card2 = dark ? mixH(bg, "#ffffff", hc ? 0.16 : 0.13) : mixH(bg, "#000000", 0.035),
    fg = dark ? "#f2f4f7" : "#14171c",
    mut = dark ? mixH(fg, bg, hc ? 0.15 : 0.42) : hc ? "#2b2b2b" : "#5f6672",
    bd = dark ? (hc ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.10)") : hc ? "rgba(0,0,0,.6)" : "rgba(15,23,42,.09)";
  const V = {
    "--bg": bg,
    "--card": card,
    "--cardo": card,
    "--card2": card2,
    "--fg": fg,
    "--tx": fg,
    "--mut": mut,
    "--mu": mut,
    "--bd": bd,
    "--pa": acc,
    "--ac": acc,
    "--pa2": t[3],
    "--c1": acc,
    "--c2": "#30b0c7",
    "--c3": "#ff9f0a",
    "--c4": t[3],
    "--c5": "#ff375f",
    "--c6": "#30d158",
    "--pfill": dark ? "rgba(255,255,255,.08)" : "rgba(15,23,42,.06)",
    "--pfill2": dark ? "rgba(255,255,255,.14)" : "rgba(15,23,42,.1)",
    "--psep": bd,
    "--pglass": mixH(bg, dark ? "#ffffff" : "#ffffff", dark ? 0.04 : 0.6),
    "--sh": dark ? "inset 0 1px 0 rgba(255,255,255,.05), 0 10px 28px rgba(0,0,0,.38)" : "0 1px 2px rgba(15,23,42,.05), 0 10px 28px rgba(15,23,42,.07)",
    "--pshadow": dark ? "inset 0 1px 0 rgba(255,255,255,.05), 0 10px 28px rgba(0,0,0,.38)" : "0 1px 2px rgba(15,23,42,.05), 0 10px 28px rgba(15,23,42,.07)",
    "--zo": String([0, dark ? 0.06 : 0.07, dark ? 0.11 : 0.12][S.zel ?? 1]),
    "--zoom": (S.tsz || 100) / 100,
  };
  for (const k in V) st.setProperty(k, V[k]);
  S.look = "premium";
  h.dataset.look = "premium";
  h.dataset.pal = t[0];
  h.dataset.fx = "none";
  h.dataset.nav = S.navs || "capsule";
  h.dataset.rad = "r";
  h.dataset.anim = S.anim === 0 ? "off" : "on";
  h.classList.toggle("pdark", dark);
  h.classList.add("bgp", "ap2");
  h.classList.remove("lg");
  const mc = document.querySelector('meta[name="theme-color"]');
  if (mc) mc.content = bg;
  // police
  const F = FONTS[S.font] || FONTS.inter;
  let fl = $("ffl"),
    fs = $("ffs");
  if (F[1]) {
    if (!fl) {
      fl = document.createElement("link");
      fl.id = "ffl";
      fl.rel = "stylesheet";
      document.head.appendChild(fl);
    }
    const href = "https://fonts.googleapis.com/css2?family=" + F[1] + "&display=swap";
    if (fl.href !== href) fl.href = href;
    if (!fs) {
      fs = document.createElement("style");
      fs.id = "ffs";
      document.head.appendChild(fs);
    }
    fs.textContent = "body,body *:not(svg):not(svg *):not(.ic){font-family:" + F[2] + "!important}";
  } else if (fs) fs.textContent = "";
}
const apSet = (k, v) => {
  if (v === "" || v === null) delete S[k];
  else S[k] = v;
  save();
  render();
};
// aperçu d'un thème : un petit écran de l'app dessiné à ses couleurs
function thPrev(t) {
  const on = (S.th || "bleu") == t[0];
  return (
    '<button class="apth' + (on ? " on" : "") + '" style="--a:' + t[2] + ";--b:" + t[3] + ";--l:" + t[4] + ";--d:" + t[5] + '" onclick="apSet(\'th\',\'' + t[0] + '\');S.accx=undefined;save();render()">' +
    '<span class="apthp"><span class="apthl"><i class="h"></i><i class="c1"></i><i class="c2"></i><i class="c3"></i></span><span class="apthd"><i class="h"></i><i class="c1"></i><i class="c2"></i><i class="c3"></i></span></span>' +
    "<b>" + t[1] + "</b>" + (on ? '<em>' + icn("check") + "</em>" : "") + "</button>"
  );
}
function appearance() {
  const seg = (k, L, cur) => '<div class="segc">' + L.map((x) => '<button class="' + (String(cur) === String(x[0]) ? "on" : "") + "\" onclick=\"apSet('" + k + "'," + JSON.stringify(x[0]).replace(/"/g, "'") + ')">' + x[1] + "</button>").join("") + "</div>",
    row = (ic, col, t, sub, ctl) => '<div class="aprw"><span class="aprwi" style="background:' + col + '">' + icn(ic) + '</span><div class="aprwt"><b>' + t + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + "</div>" + ctl + "</div>",
    accs = ["", "#0a84ff", "#2e9d6a", "#0fa3b1", "#8b5cf6", "#e0457b", "#c27a2c", "#ff9f0a", "#ff453a"];
  return (
    '<div class="aphero"><div><span>Apparence</span><h3>' + esc(thCur()[1]) + "</h3><p>Un thème choisit la couleur d’accent et la teinte du fond. Tout le site s’accorde : surfaces, en-têtes, halos et motif.</p></div>" +
    '<div class="apheroi"><i></i><i></i><i></i></div></div>' +
    '<h3 class="libh">Thème</h3><div class="apthg">' + THM.map(thPrev).join("") + "</div>" +
    '<h3 class="libh">Réglages</h3><div class="cgrp">' +
    row("eye", "#5e5ce6", "Mode", "Automatique suit ton téléphone ou ton ordinateur (actuellement " + (isDark() ? "sombre" : "clair") + ").", seg("mode", [["auto", "Auto"], ["light", "Clair"], ["dark", "Sombre"]], S.mode || "auto")) +
    row("spark", "#ff9f0a", "Couleur d’accent", "Pour remplacer celle du thème.",
      '<div class="apacc">' + accs.map((c) => '<button class="' + ((S.accx || "") == c ? "on" : "") + '" style="--c:' + (c || thCur()[2]) + '" onclick="apSet(\'accx\',\'' + c + '\')" aria-label="' + (c ? "Accent " + c : "Selon le thème") + '">' + (c ? "" : "A") + "</button>").join("") + "</div>") +
    row("image", "#30b0c7", "Motif zellige", "Le décor andalou du fond.", seg("zel", [[0, "Aucun"], [1, "Discret"], [2, "Marqué"]], S.zel ?? 1)) +
    row("edit", "#ff375f", "Police", "", seg("font", THM_FONTS, S.font || "inter")) +
    row("file", "#30d158", "Taille du texte", "", seg("tsz", [[90, "S"], [100, "M"], [112, "L"], [125, "XL"]], S.tsz || 100)) +
    row("play", "#bf5af2", "Animations", "Transitions, chiffres qui défilent, récompenses.", tgl(S.anim !== 0, "apAnim")) +
    row("edit", "#c27a2c", "Titres élégants", "Une police d’affichage pour les grands titres.", tgl(S.dfont !== 0, "apDfont")) +
    row("clock", "#ff9f0a", "Teinte selon l’heure", "Fond plus doré le matin, orangé le soir, plus profond la nuit.", tgl(S.tod !== 0, "apTod")) +
    row("bell", "#ff375f", "Sons discrets", "Un petit carillon pour une bonne réponse, un bruit de papier pour les cartes.", tgl(S.snd !== 0, "apSnd")) +
    row("eye", "#64d2ff", "Reflet de lumière", "Sur ordinateur, un reflet suit la souris sur les cartes.", tgl(S.vlight !== 0, "apVl")) +
    row("check", "#d9b25f", "Motif qui se dore", "Le motif du fond se teinte d’or à mesure que tu remplis tes objectifs du jour.", tgl(S.zgold !== 0, "apZg")) +
    row("cal", "#5e5ce6", "Accueil selon le moment", "Le matin, ton programme du jour en grand ; le soir, le bilan et ce qui t’attend demain.", tgl(S.mom !== 0, "apMom")) +
    row("star", "#30d158", "Touches de saison", "Une petite décoration sur l’accueil selon la période (hiver, Ramadan, printemps, été, veille du concours).", tgl(S.ssn !== 0, "apSsn")) +
    row("spark", "#30b0c7", "Zellige au toucher", "Le motif s’illumine autour de ton doigt.", tgl(S.zglow !== 0, "apZglow")) +
    "</div>" +
    '<h3 class="libh">Barre de navigation sur ordinateur</h3><div class="apnav">' +
    [["capsule", "Capsule", "Flotte en haut, l’onglet actif prend la couleur du thème"], ["rail", "Rail", "Colonne à gauche, toujours visible"], ["dock", "Dock", "En bas de l’écran, comme sur un Mac"]]
      .map((x) => '<button class="apnv' + ((S.navs || "capsule") == x[0] ? " on" : "") + '" onclick="apSet(\'navs\',\'' + x[0] + '\')"><i class="apnv-' + x[0] + '"><em></em><u><s></s><s></s><s></s><s></s></u></i><b>' + x[1] + "</b><small>" + x[2] + "</small></button>")
      .join("") +
    "</div>" +
    (typeof fxAppIconPick == "function" ? fxAppIconPick() : "") +
    '<p class="m" style="font-size:12.5px;margin:10px 4px 0">Les couleurs de contenu ne changent pas d’un thème à l’autre : flashcards en orange, QCM en violet, erreurs en rouge, et chaque UE garde sa couleur.</p>'
  );
}
const apAnim = (x) => apSet("anim", +x ? 1 : 0),
  apDfont = (x) => apSet("dfont", +x ? 1 : 0),
  apTod = (x) => apSet("tod", +x ? 1 : 0),
  apZglow = (x) => apSet("zglow", +x ? 1 : 0),
  apSsn = (x) => apSet("ssn", +x ? 1 : 0),
  apSnd = (x) => (apSet("snd", +x ? 1 : 0), +x && typeof sndPlay == "function" && sndPlay("ok")),
  apVl = (x) => apSet("vlight", +x ? 1 : 0),
  apZg = (x) => apSet("zgold", +x ? 1 : 0),
  apMom = (x) => apSet("mom", +x ? 1 : 0);
