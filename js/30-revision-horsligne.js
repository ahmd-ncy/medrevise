// ================= Révision du jour (enchaînée) et hors connexion =================

// ---------- Session du jour (« Ce soir » après 18 h) : flashcards dues → QCM → questions 3D, en un seul geste ----------
// Les étapes s'enchaînent sans écran intermédiaire ; un seul bilan à la fin (soirFin).
let MIX = null;
const soirH = () => {
  const h = new Date().getHours();
  return h >= 18 || h < 5;
};
// nombre de QCM de la séance : l'objectif du jour (Réglages), pour que la séance ferme l'anneau
const mixQn = () => (S.qcm.length ? Math.min(S.qcm.length, S.goal || 20) : 0);
function mixPlan() {
  const cards = cardsToday().all.slice(0, 30),
    ids = new Set(),
    pri = [...qcmDue(), ...S.err.map((id) => S.qcm.find((q) => q.id === id)).filter(Boolean)].filter((q) => !ids.has(q.id) && ids.add(q.id)),
    // complète avec les questions jamais vues, puis les moins récentes, jusqu'à l'objectif
    rest = S.qcm.filter((q) => !ids.has(q.id)).sort((a, b) => (!a.due ? -1 : !b.due ? 1 : a.due < b.due ? -1 : 1)),
    qs = pri.concat(rest).slice(0, Math.max(mixQn(), Math.min(pri.length, 15))),
    st = (S.atq && S.atq.s) || {},
    // atlas : le modèle où tu as le plus d'erreurs, sinon le dernier utilisé
    weak = {};
  Object.entries(st).forEach(([k, o]) => {
    const m = k.split("|")[0];
    weak[m] = (weak[m] || 0) + (o.k || 0);
  });
  const hist = (S.atq && S.atq.hist) || [],
    model = Object.keys(weak).sort((a, b) => weak[b] - weak[a])[0] || (hist.length ? hist[hist.length - 1].m : null),
    steps = [];
  if (cards.length) steps.push({ k: "cards", n: cards.length, list: cards, l: "Flashcards" });
  if (qs.length) steps.push({ k: "qcm", n: qs.length, list: qs, l: "QCM" });
  if (typeof atlasOk == "function" && atlasOk() && model) steps.push({ k: "atlas", n: 10, m: model, l: "Questions 3D" });
  return steps;
}
// durée estimée, la même partout : 15 s par carte, 1 min 12 par QCM, 24 s par question 3D
const mixMin = (P) => Math.max(1, Math.round(P.reduce((t, s) => t + s.n * (s.k == "cards" ? 0.25 : s.k == "qcm" ? 1.2 : 0.4), 0)));
const mixLab = (P) => P.map((s) => s.n + " " + { cards: "carte" + (s.n > 1 ? "s" : ""), qcm: "QCM", atlas: "question" + (s.n > 1 ? "s" : "") + " 3D" }[s.k]).join(" + ");
// carte de l'ancien accueil
function mixCard() {
  const P = mixPlan();
  if (!P.length) return "";
  return (
    '<button class="rs mixc" style="--sc:var(--c4)" onclick="mixStart()">' + icn("target") +
    '<span style="flex:1"><small>' + (soirH() ? "Ce soir" : "Séance du jour") + " · " + mixMin(P) + " min</small><br><b>" + mixLab(P) + "</b></span>" + icn("chev") + "</button>"
  );
}
function mixStart() {
  const P = mixPlan();
  if (!P.length) return toast("Rien à réviser pour aujourd’hui");
  MIX = { steps: P, i: 0, res: [], t0: Date.now(), f0: flame() };
  mixStep();
}
function mixStep() {
  const s = MIX && MIX.steps[MIX.i];
  if (!s) return mixDone();
  if (s.k == "atlas") {
    MIX.live = true;
    ATL.auto = "mix";
    return atlasGo(s.m);
  }
  MIX.live = true;
  go(s.k);
  R.n = 0;
  start(s.k, s.list, { mode: "train" });
}
// Appelé à la fin d'une étape (flashcards ou QCM) : garde le résultat et enchaîne sans écran intermédiaire.
// Renvoie true si la séance continue ou se termine (fin() n'affiche alors pas son propre bilan).
function mixAfter(r) {
  if (!MIX || !MIX.live) return false;
  MIX.res.push(r);
  MIX.live = false;
  const nx = MIX.steps[MIX.i + 1];
  if (nx && nx.k != "atlas") {
    MIX.i++;
    R = {}; // la séance précédente est finie : go() ne doit pas demander de la quitter
    mixStep();
    return true;
  }
  if (nx) return false; // l'étape 3D garde son écran de transition (mixNext)
  mixDone();
  return true;
}
// texte ajouté à l'écran de fin d'une étape (avant les questions 3D)
function mixNext() {
  if (!MIX || !MIX.live) return "";
  MIX.live = false;
  const nx = MIX.steps[MIX.i + 1];
  return (
    '<div class="mixn"><small>Séance · étape ' + (MIX.i + 1) + " / " + MIX.steps.length + " terminée</small>" +
    (nx
      ? '<button class="b p" onclick="MIX.i++;mixStep()">Étape suivante : ' + esc(nx.l) + " (" + nx.n + ") ›</button>"
      : '<button class="b p" onclick="mixDone()">Terminer la séance</button>') +
    "</div>"
  );
}
function mixDone() {
  const M = MIX;
  MIX = null;
  R = {};
  if (M) {
    M.min = Math.max(1, Math.round((Date.now() - M.t0) / 60000));
    // gardé pour l'état « fait » de la carte de l'Accueil et pour rouvrir le récapitulatif
    S.soirD = { d: day(), res: M.res, min: M.min, f0: M.f0 };
    save();
  }
  go("home");
  if (M) soirFin(M);
}
const soirOk = () => !!(S.soirD && S.soirD.d == day());
function soirAgain() {
  if (soirOk()) soirFin(S.soirD);
}
let LASTC = null; // dernière séance de flashcards, pour enchaîner sur les QCM avec un seul bilan le soir
// Écran de fin de séance, minimal : anneau du jour, flamme, résultats, ce qui tombe demain.
function soirFin(M) {
  const d = dd(),
    o = d.o.slice(0, 3),
    nd = o.filter(([t, n]) => OBJ[t].v(d) >= n).length,
    p = o.length ? nd / o.length : 1,
    C = 2 * Math.PI * 52,
    c = M.res.find((r) => r.k == "cards"),
    q = M.res.find((r) => r.k == "qcm"),
    min = M.min || Math.max(1, Math.round((Date.now() - M.t0) / 60000)),
    fl = flame(),
    dem = day(1),
    dc = S.cards.filter((x) => x.due && x.due <= dem).length,
    dj = S.chap.length ? (jPlan(2).days[1] || { rev: [], neu: [] }) : { rev: [], neu: [] },
    dch = dj.rev.length + dj.neu.length,
    tile = (v, l, cl) => "<div" + (cl ? ' class="' + cl + '"' : "") + "><b>" + v + "</b><small>" + l + "</small></div>";
  const o2 = document.createElement("div");
  o2.id = "soir";
  o2.className = "soir";
  o2.setAttribute("role", "dialog");
  o2.setAttribute("aria-label", "Fin de la séance");
  o2.innerHTML =
    '<div class="soirb"><svg class="soirr" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-opacity=".15" stroke-width="10"/>' +
    '<circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + C + '" stroke-dashoffset="' + C * (1 - p) + '" transform="rotate(-90 60 60)"/></svg>' +
    '<div class="soirf">' + icn("flame") + "<b>" + fl + "</b>" + (fl > M.f0 ? "<em>+" + (fl - M.f0) + "</em>" : "") + "</div>" +
    "<h2>" + (soirH() ? "Bonne nuit" : "Séance terminée") + "</h2>" +
    '<p class="m">' + (o.length ? (nd == o.length ? "Journée bouclée" : nd + " objectif" + (nd > 1 ? "s" : "") + " sur " + o.length) : "") + "</p>" +
    '<div class="soirg">' +
    (c ? tile(c.ok + "/" + c.n, "cartes sues") : "") +
    (q ? tile(String(q.s).replace(".", ","), "/20 en QCM", q.s >= 14 ? "ok" : q.s >= 10 ? "" : "ko") : "") +
    tile(min + " min", "de séance") +
    "</div>" +
    '<div class="soird"><small>Demain</small><span>' + (dc ? dc + " carte" + (dc > 1 ? "s" : "") : "Aucune carte") + (dch ? " · " + dch + " chapitre" + (dch > 1 ? "s" : "") : "") + "</span></div>" +
    '<button class="big" onclick="soirClose()">Fermer</button></div>';
  document.body.appendChild(o2);
  document.body.classList.add("srlock");
}
function soirClose() {
  const o = $("soir");
  if (o) o.remove();
  document.body.classList.remove("srlock");
  render();
}

// ---------- hors connexion : livrets (PDF), images des cartes et atlas téléchargés à l'avance ----------
let OFFK = null; // clés déjà présentes dans la base locale de l'appareil
async function offKeys(force) {
  if (OFFK && !force) return OFFK;
  try {
    OFFK = new Set(await idbKeys());
  } catch (e) {
    OFFK = new Set();
  }
  return OFFK;
}
// fichiers nécessaires à un chapitre : PDF des livrets et images des cartes à trous
function offItems(ch) {
  return [
    ...S.courses.filter((x) => x.ch === ch && x.pdf).map((x) => x.id),
    ...S.cards.filter((x) => x.ch === ch && x.oc).map((x) => "im:" + x.id),
  ];
}
function offState(ch) {
  const it = offItems(ch);
  if (!it.length) return "none";
  if (!OFFK) return "?";
  return it.every((k) => OFFK.has(k)) ? "ok" : "no";
}
function offBtn(ch) {
  const s = offState(ch);
  if (s == "none") return "";
  return (
    '<button class="offb ' + s + '" onclick="event.stopPropagation();offChap(\'' + ch + '\')" title="' +
    (s == "ok" ? "Disponible hors connexion" : "Télécharger pour réviser hors connexion") + '" aria-label="' +
    (s == "ok" ? "Disponible hors connexion" : "Télécharger pour hors connexion") + '">' +
    (s == "ok"
      ? '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>') +
    "</button>"
  );
}
// bibliothèques utiles hors connexion (le service worker les garde)
function offLibs(atlas) {
  const L = ["vendor/pdf.min.js", "vendor/pdf.worker.min.js"].concat(atlas ? ["vendor/three-atlas-2.js"] : []);
  return Promise.all(L.map((u) => fetch(u).catch(() => null)));
}
async function offChap(ch, quiet) {
  if (!navigator.onLine) return toast("Pas de connexion : impossible de télécharger maintenant.");
  const it = offItems(ch),
    keys = await offKeys(true),
    miss = it.filter((k) => !keys.has(k));
  if (!miss.length) {
    if (!quiet) toast("Ce chapitre est déjà disponible hors connexion ✔");
    return 0;
  }
  let ok = 0;
  for (const k of miss) {
    if (!quiet) toast("Téléchargement " + (ok + 1) + " / " + miss.length + "…", 1);
    try {
      if ((await pdfGet(k)) != null) ok++;
    } catch (e) {}
  }
  await offLibs();
  await offKeys(true);
  if (!quiet) toast(ok == miss.length ? "Chapitre disponible hors connexion ✔" : ok + " fichier(s) sur " + miss.length + " : les autres ne sont pas dans ton compte.");
  if (tab == "cours" && $("lst")) $("lst").innerHTML = lst();
  return ok;
}
async function offAll() {
  if (!navigator.onLine) return toast("Pas de connexion : impossible de télécharger maintenant.");
  const chs = S.chap.filter((c) => offItems(c.id).length);
  let n = 0;
  for (let i = 0; i < chs.length; i++) {
    toast("Chapitre " + (i + 1) + " / " + chs.length + " : " + esc(chs[i].titre) + "…", 1);
    n += await offChap(chs[i].id, true);
  }
  if (typeof atlasOk == "function" && atlasOk()) await atlasOffAll(true);
  toast("Tout est disponible hors connexion ✔ (" + n + " fichier" + (n > 1 ? "s" : "") + " téléchargé" + (n > 1 ? "s" : "") + ")");
  if (tab == "cours" && $("lst")) $("lst").innerHTML = lst();
}
// barre « hors connexion » en haut de la page Cours
function offBar() {
  if (!S.chap.some((c) => offItems(c.id).length)) return "";
  if (!OFFK) offKeys().then(() => tab == "cours" && !R.id && $("lst") && ($("lst").innerHTML = lst(), $("offbar") && ($("offbar").outerHTML = offBar())));
  const chs = S.chap.filter((c) => offItems(c.id).length),
    ok = OFFK ? chs.filter((c) => offState(c.id) == "ok").length : 0;
  const all = OFFK && ok == chs.length;
  return (
    '<div id="offbar" class="offbar' + (all ? " ok" : "") + '"><span>' + icn(all ? "check" : "cloud") + "<b>" + (all ? "Disponible hors connexion" : "Hors connexion") + "</b><small>" +
    (OFFK ? (all ? chs.length + " chapitres enregistrés sur cet appareil" : ok + " / " + chs.length + " chapitres enregistrés") : "…") +
    "</small></span>" + (all ? "" : '<button class="b" onclick="offAll()">Tout télécharger</button>') + "</div>"
  );
}
// atlas : les modèles sont gardés dans le cache de l'appareil
async function atlasOffState() {
  const out = {};
  try {
    const ca = await caches.open(ATL.cache);
    for (const m of ATL.models) out[m.id] = !!((await ca.match("/atlas/" + m.id + ".glb")) || (await ca.match("/atlas/" + m.id + "-hd.glb")));
  } catch (e) {}
  return out;
}
async function atlasOffAll(quiet) {
  if (!navigator.onLine) return toast("Pas de connexion : impossible de télécharger maintenant.");
  let n = 0;
  for (const m of ATL.models) {
    if (ATL.files && !atlasHas(m.id)) continue;
    if (!quiet) toast("Atlas « " + esc(m.titre) + " »…", 1);
    try {
      await atlasFile(m.id);
      n++;
    } catch (e) {}
  }
  await offLibs(true);
  if (!quiet) toast(n + " atlas disponible" + (n > 1 ? "s" : "") + " hors connexion ✔");
  atlasOffPaint();
}
async function atlasOffPaint() {
  const box = $("atoff");
  if (!box) return;
  const st = await atlasOffState(),
    ok = ATL.models.filter((m) => st[m.id]).length;
  box.innerHTML =
    '<span><b>Hors connexion</b><small>' + (ok ? ATL.models.filter((m) => st[m.id]).map((m) => m.titre).join(", ") + " : disponible" + (ok > 1 ? "s" : "") + " sans internet" : "Aucun atlas téléchargé sur cet appareil") +
    "</small></span>" + (ok < ATL.models.length ? '<button class="b" onclick="atlasOffAll()">Tout télécharger</button>' : '<span class="offok">✓</span>');
}
// QCM de la séance du jour, et lancement direct depuis le bilan des flashcards
const mixQcm = () => (mixPlan().find((s) => s.k == "qcm") || {}).list || [];
function qcmChain() {
  const l = mixQcm();
  if (!l.length) return;
  R = {};
  // le soir, cartes puis QCM finissent sur le même écran « Bonne nuit »
  if (soirH() && LASTC)
    MIX = { steps: [{ k: "cards", l: "Flashcards", n: LASTC.n }, { k: "qcm", l: "QCM", list: l, n: l.length }], i: 1, res: [LASTC], t0: LASTC.t0 || Date.now(), f0: flame(), live: true };
  LASTC = null;
  go("qcm");
  R.n = 0;
  start("qcm", l, { mode: "train" });
  render();
}
