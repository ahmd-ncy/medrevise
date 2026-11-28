// ================= Glossaire : les mots des cours, des flashcards et des atlas =================
const nz = (t) => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/\s+/g, " ").trim();
let GLO = null,
  GLO_SIG = "";
const GLO_STOP = new Set(["le", "la", "les", "un", "une", "des", "de", "du", "et", "ou", "en", "a", "au", "aux"]);
function gloClean(t) {
  return String(t || "").replace(/\*\*|\*/g, "").replace(/\s+/g, " ").trim();
}
function gloOk(t) {
  const w = t.split(" ");
  return t.length >= 3 && t.length <= 48 && w.length <= 5 && !/^\d/.test(t) && !GLO_STOP.has(nz(t)) && !/[?!]$/.test(t);
}
// construit (une fois par version du contenu) la liste des termes
function gloBuild() {
  const sig = S.courses.length + ":" + S.cards.length + ":" + S.chap.length + ":" + Object.keys(S.glo || {}).length + ":" + (localStorage.getItem("mr_atlas_fic") || "").length + ":" + (typeof ATL == "object" && ATL.noms ? 1 : 0);
  if (GLO && sig === GLO_SIG) return GLO;
  const map = new Map(),
    add = (term, def, src, rank) => {
      term = gloClean(term).replace(/^[-–•]\s*/, "").replace(/\s*[:：]$/, "");
      if (!gloOk(term)) return;
      const k = nz(term);
      let e = map.get(k);
      if (!e) map.set(k, (e = { t: term[0].toUpperCase() + term.slice(1), n: k, d: "", r: 9, src: [], ch: null, mid: null, atl: null }));
      if (def && rank < e.r) {
        e.d = gloClean(def);
        e.r = rank;
      }
      if (src) {
        e.src.push(src);
        if (src.ch && !e.ch) {
          e.ch = src.ch;
          e.mid = (CH(src.ch) || {}).mid || null;
        }
        if (src.atl && !e.atl) e.atl = src.atl;
      }
    };
  // 1) livrets : « - Terme : définition » puis les mots en gras dans leur phrase
  for (const c of S.courses) {
    if (!c.texte) continue;
    const lines = c.texte.split("\n");
    lines.forEach((l, li) => {
      const m = l.match(/^\s*-\s*(\*\*)?([^:*]{2,60}?)(\*\*)?\s*(\([^)]*\))?\s*:\s*(.{6,})$/);
      if (m) add(m[2], m[2].trim() + (m[4] ? " " + m[4] : "") + " : " + m[5], { k: "cours", id: c.id, ch: c.ch, li }, 1);
      const re = /\*\*([^*]{2,48})\*\*/g;
      let b;
      while ((b = re.exec(l))) {
        const sent = l.replace(/^#+\s*|^-\s*/, "");
        add(b[1], sent, { k: "cours", id: c.id, ch: c.ch, li }, 3);
      }
    });
  }
  // 2) flashcards de définition
  for (const x of S.cards) {
    const r = gloClean(x.recto),
      m = r.match(/^(?:qu['’]est[- ]ce (?:que|qu['’])\s*|d[ée]finition (?:de |du |des |d['’])?|d[ée]finis(?:sez)? |que signifie |que veut dire )(.+?)\s*\??$/i);
    if (m) add(m[1].replace(/^(le |la |les |l['’]|un |une )/i, ""), x.verso, { k: "carte", id: x.id, ch: x.ch }, 2);
    else if (r.split(" ").length <= 4 && !/\?$/.test(r)) add(r, x.verso, { k: "carte", id: x.id, ch: x.ch }, 2);
  }
  // 3) fiches des atlas déjà ouverts
  try {
    const F = JSON.parse(localStorage.getItem("mr_atlas_fic") || "{}");
    for (const aid in F)
      for (const k in F[aid]) {
        const f = F[aid][k];
        add(f.t, f.r.map((r) => r[0] + " : " + r[1]).join(" · "), { k: "3d", atl: aid }, 4);
      }
  } catch (e) {}
  // 4) noms des structures 3D (sans définition)
  if (typeof ATL == "object" && ATL.noms)
    for (const aid in ATL.noms) for (const t of ATL.noms[aid]) if (t.length < 40) add(t.replace(/ (droite?|gauche)s?$/i, ""), "", { k: "3d", atl: aid }, 8);
  // 5) mes ajouts et corrections
  for (const k in S.glo || {}) {
    const g = S.glo[k];
    if (g.hide) map.delete(k);
    else add(g.t || k, g.d, { k: "moi" }, 0);
  }
  GLO = [...map.values()].sort((a, b) => a.n.localeCompare(b.n, "fr"));
  GLO_SIG = sig;
  return GLO;
}
function gloKind(e) {
  if (e.src.some((s) => s.k == "cours" || s.k == "carte" || s.k == "moi")) return e.t.length <= 6 && e.t === e.t.toUpperCase() && /[A-Z]/.test(e.t) ? "abr" : "cours";
  return "3d";
}
const GLO_K = { cours: ["Cours", "#0a84ff"], abr: ["Abréviation", "#ff9f0a"], "3d": ["Anatomie 3D", "#30b0c7"] };
function gloLoadNoms() {
  if (typeof ATL != "object" || ATL.noms) return;
  fetch("vendor/atlas-noms.json")
    .then((r) => r.json())
    .then((j) => {
      ATL.noms = j;
      GLO = null;
      if (tab == "glo") render();
    })
    .catch(() => {});
}
function gloFav(n, ev) {
  if (ev) ev.stopPropagation();
  S.glof = S.glof || [];
  const i = S.glof.indexOf(n);
  i < 0 ? S.glof.push(n) : S.glof.splice(i, 1);
  save();
  render();
}
function gloDay(L) {
  const c = L.filter((e) => e.d && gloKind(e) != "3d");
  if (!c.length) return null;
  let h = 0;
  for (const ch of day()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return c[h % c.length];
}
function gloPage() {
  gloLoadNoms();
  const all = gloBuild(),
    f = R.gf || "tout",
    q = nz(R.gq || ""),
    favs = S.glof || [],
    hard = S.glod || [];
  let L = all.filter((e) => {
    const k = gloKind(e);
    if (f == "tout" && k == "3d" && !q) return false;
    if (f == "fav" && !favs.includes(e.n)) return false;
    if (f == "dur" && !hard.includes(e.n)) return false;
    if (f == "abr" && k != "abr") return false;
    if (f == "3d" && k != "3d") return false;
    if (f.startsWith("m:") && e.mid != f.slice(2)) return false;
    if (q && !e.n.includes(q) && !nz(e.d).includes(q)) return false;
    return true;
  });
  if (q) L.sort((a, b) => (a.n.startsWith(q) ? 0 : a.n.includes(q) ? 1 : 2) - (b.n.startsWith(q) ? 0 : b.n.includes(q) ? 1 : 2) || a.n.localeCompare(b.n, "fr"));
  const shown = L.slice(0, R.gn || 240),
    nCours = all.filter((e) => gloKind(e) != "3d").length,
    w = gloDay(all),
    groups = {};
  shown.forEach((e) => {
    const l = q ? "Résultats" : (e.n[0] || "#").toUpperCase().replace(/[^A-Z]/, "#");
    (groups[l] = groups[l] || []).push(e);
  });
  const chip = (k, t) => '<button class="' + (f == k ? "on" : "") + '" onclick="R.gf=\'' + k + "';R.gn=0;render()\">" + t + "</button>";
  return (
    '<div class="glh"><div class="glht"><span class="glhk">' + icn("book") + " Mon glossaire</span><h1>Glossaire</h1><p>" + nCours.toLocaleString("fr-FR") + " termes de tes cours et flashcards" + (typeof ATL == "object" && ATL.noms ? ", et les structures de tes atlas" : "") + ".</p>" +
    '<div class="glhs">' + icn("search") + '<input id="glq" type="search" placeholder="Chercher un terme…" value="' + esc(R.gq || "") + '" oninput="R.gq=this.value;clearTimeout(window.GLT);window.GLT=setTimeout(()=>{render();const i=$(\'glq\');i.focus();i.setSelectionRange(i.value.length,i.value.length)},180)" autocomplete="off"></div>' +
    '<div class="glha"><button onclick="gloQuiz()">' + icn("cards") + ' Quiz des définitions</button><button onclick="gloEdit()">' + icn("plus") + " Ajouter un terme</button></div></div>" +
    (w ? '<button class="glwd" onclick="gloSheet(\'' + esc(w.n).replace(/'/g, "\\'") + '\')"><small>' + icn("star") + " Mot du jour</small><b>" + esc(w.t) + "</b><span>" + esc(w.d.slice(0, 110)) + (w.d.length > 110 ? "…" : "") + "</span></button>" : "") +
    "</div>" +
    '<div class="glf">' + chip("tout", "Tous") + chip("fav", "★ Favoris") + chip("dur", "Difficiles") + chip("abr", "Abréviations") + chip("3d", "Anatomie 3D") + S.mat.map((m) => chip("m:" + m.id, esc(m.nom))).join("") + "</div>" +
    '<div class="glw">' +
    (shown.length
      ? '<div class="gll">' +
        Object.entries(groups)
          .map(([l, es]) => '<section id="gl_' + l + '"><h3 class="gllt">' + l + '</h3><div class="glg">' + es.map(gloCard).join("") + "</div></section>")
          .join("") +
        (L.length > shown.length ? '<button class="b glmore" onclick="R.gn=(R.gn||240)+240;render()">Afficher ' + Math.min(240, L.length - shown.length) + " de plus (" + (L.length - shown.length) + " restants)</button>" : "") +
        "</div>"
      : '<div class="glempty">' + gloEmptyArt() + "<b>" + (q ? "Aucun terme trouvé" : f == "fav" ? "Pas encore de favori" : f == "dur" ? "Aucun mot difficile" : "Aucun terme pour l’instant") + "</b><small>" +
        (q ? "Essaie un autre mot, ou ajoute-le toi-même." : f == "fav" ? "Touche l’étoile d’un terme pour le garder ici." : f == "dur" ? "Les mots ratés au quiz arrivent ici." : "Les termes en gras de tes livrets apparaîtront ici.") + "</small></div>") +
    (q ? "" : '<nav class="glaz" aria-label="Index">' + "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l) => '<button ' + (groups[l] ? "" : "disabled ") + 'onclick="$(\'gl_' + l + '\')&&$(\'gl_' + l + '\').scrollIntoView({behavior:\'smooth\',block:\'start\'})">' + l + "</button>").join("") + "</nav>") +
    "</div>"
  );
}
function gloCard(e) {
  const k = gloKind(e),
    m = e.mid ? M(e.mid) : null,
    col = m ? m.couleur : GLO_K[k][1],
    fav = (S.glof || []).includes(e.n);
  return (
    '<div class="glc" role="button" tabindex="0" style="--sc:' + col + '" onclick="gloSheet(\'' + esc(e.n).replace(/'/g, "\\'") + '\')"><div class="glct"><b>' + esc(e.t) + '</b><button class="glst' + (fav ? " on" : "") + '" aria-label="Favori" onclick="gloFav(\'' + esc(e.n).replace(/'/g, "\\'") + "',event)\">" + (fav ? "★" : "☆") + "</button></div>" +
    (e.d ? "<p>" + esc(e.d) + "</p>" : '<p class="m">Structure de l’atlas ' + esc(((typeof ATL == "object" && ATL.models.find((x) => x.id == e.atl)) || {}).titre || "") + "</p>") +
    '<div class="glcp"><span style="--k:' + col + '">' + esc(m ? m.nom : GLO_K[k][0]) + "</span>" + (e.ch && CH(e.ch).titre ? "<em>" + esc(CH(e.ch).titre) + "</em>" : "") + (e.atl ? '<em class="g3">3D</em>' : "") + "</div></div>"
  );
}
function gloFind(n) {
  return gloBuild().find((e) => e.n === n);
}
function gloSheet(n) {
  const e = gloFind(n);
  if (!e) return;
  const k = gloKind(e),
    m = e.mid ? M(e.mid) : null,
    col = m ? m.couleur : GLO_K[k][1],
    fav = (S.glof || []).includes(e.n),
    re = new RegExp("\\b" + e.n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"),
    qs = S.qcm.filter((q) => re.test(nz(q.enonce + " " + q.props.map((p) => p.t).join(" ")))),
    cs = e.src.find((s) => s.k == "cours"),
    rel = e.ch ? gloBuild().filter((x) => x.ch == e.ch && x.n != e.n && gloKind(x) != "3d").slice(0, 6) : [],
    et = gloEtym(e.n);
  let o = $("glsh");
  if (!o) {
    o = document.createElement("div");
    o.id = "glsh";
    o.className = "netsh";
    o.onclick = (ev) => ev.target === o && o.remove();
    document.body.appendChild(o);
  }
  window.GLQ = qs;
  o.innerHTML =
    '<div class="netb gls" style="--sc:' + col + '"><div class="glsh-h"><div><small style="color:' + col + '">' + esc(m ? m.nom : GLO_K[k][0]) + (e.ch && CH(e.ch).titre ? " · " + esc(CH(e.ch).titre) : "") + "</small><h2>" + esc(e.t) + '</h2></div><button class="glst' + (fav ? " on" : "") + '" onclick="gloFav(\'' + esc(e.n).replace(/'/g, "\\'") + "');gloSheet('" + esc(e.n).replace(/'/g, "\\'") + "')\">" + (fav ? "★" : "☆") + '</button><button class="netx" onclick="$(\'glsh\').remove()" aria-label="Fermer">✕</button></div>' +
    (e.d ? '<p class="glsd">' + esc(e.d) + "</p>" : '<p class="glsd m">Pas encore de définition : ajoute la tienne.</p>') +
    (et ? '<p class="glet">' + icn("bulb") + " " + esc(et) + "</p>" : "") +
    '<div class="glsl">' +
    (cs ? '<button onclick="$(\'glsh\').remove();go(\'cours\');R={id:\'' + cs.id + '\'};render();scrollTo(0,0)">' + icn("book") + "<span><b>Voir dans le cours</b><small>" + esc((S.courses.find((x) => x.id == cs.id) || {}).titre || "") + "</small></span></button>" : "") +
    (e.atl ? '<button onclick="$(\'glsh\').remove();atlasGo(\'' + e.atl + "'," + JSON.stringify(e.t).replace(/"/g, "&quot;") + ')">' + icn("atlas") + "<span><b>Voir en 3D</b><small>Atlas " + esc(((typeof ATL == "object" && ATL.models.find((x) => x.id == e.atl)) || {}).titre || "") + "</small></span></button>" : "") +
    (qs.length ? '<button onclick="$(\'glsh\').remove();go(\'qcm\');start(\'qcm\',GLQ)">' + icn("exam") + "<span><b>S’entraîner</b><small>" + qs.length + " QCM utilisent ce mot</small></span></button>" : "") +
    (e.d ? '<button onclick="gloToCard(\'' + esc(e.n).replace(/'/g, "\\'") + '\')">' + icn("cards") + "<span><b>En faire une flashcard</b><small>Ajoutée au chapitre</small></span></button>" : "") +
    "</div>" +
    (rel.length ? '<p class="glsq">Dans le même chapitre</p><div class="glrel">' + rel.map((x) => '<button onclick="gloSheet(\'' + esc(x.n).replace(/'/g, "\\'") + "')\">" + esc(x.t) + "</button>").join("") + "</div>" : "") +
    '<div class="glsf"><button class="b" onclick="gloEdit(\'' + esc(e.n).replace(/'/g, "\\'") + '\')">' + icn("edit") + " Modifier</button></div></div>";
}
const GLO_ET = [
  ["hepat", "hépat- : foie"], ["nephr", "néphr- : rein"], ["cardi", "cardi- : cœur"], ["pneum", "pneum- : poumon"], ["gastr", "gastr- : estomac"], ["oste", "osté- : os"], ["myo", "myo- : muscle"], ["neur", "neur- : nerf"], ["derm", "derm- : peau"],
  ["hemat", "hémat- / hém- : sang"], ["angi", "angi- : vaisseau"], ["phleb", "phléb- : veine"], ["arthr", "arthr- : articulation"], ["cyt", "cyt- : cellule"], ["leuc", "leuc- : blanc"], ["erythr", "érythr- : rouge"], ["brachi", "brachi- : bras"],
  ["cephal", "céphal- : tête"], ["thorac", "thorac- : thorax"], ["pulmon", "pulmon- : poumon"], ["ren", "rén- : rein"], ["glyc", "glyc- : sucre"], ["lip", "lip- : graisse"], ["proxim", "proximal : plus près du tronc"], ["distal", "distal : plus loin du tronc"],
  ["itis", "-ite : inflammation"], ["ite", "-ite : inflammation"], ["algie", "-algie : douleur"], ["ectomie", "-ectomie : ablation"], ["tomie", "-tomie : incision"], ["pathie", "-pathie : maladie"], ["supra", "supra- : au-dessus"], ["infra", "infra- : en dessous"], ["sub", "sub- : sous"], ["epi", "épi- : sur"], ["hypo", "hypo- : sous, moins"], ["hyper", "hyper- : au-dessus, plus"],
];
function gloEtym(n) {
  const w = n.split(/[\s-]/)[0];
  const f = GLO_ET.filter(([r]) => w.startsWith(r) || w.endsWith(r) || (r.length > 3 && w.includes(r))).slice(0, 2);
  return f.length ? f.map((x) => x[1]).join(" · ") : "";
}
function gloToCard(n) {
  const e = gloFind(n);
  if (!e || !e.d) return;
  const ch = e.ch || (S.chap[0] || {}).id;
  if (!ch) return toast("Ajoute d’abord un chapitre.");
  if (S.cards.some((c) => nz(c.recto) == nz("Définition : " + e.t))) return toast("Cette flashcard existe déjà.");
  S.cards.push({ id: "g" + Date.now().toString(36), ch, recto: "Définition : " + e.t, verso: e.d });
  save();
  toast("Flashcard ajoutée ✓");
}
function gloEdit(n) {
  const e = n ? gloFind(n) : null;
  let o = $("glsh");
  if (!o) {
    o = document.createElement("div");
    o.id = "glsh";
    o.className = "netsh";
    o.onclick = (ev) => ev.target === o && o.remove();
    document.body.appendChild(o);
  }
  o.innerHTML =
    '<div class="netb gls"><div class="glsh-h"><div><small>' + (e ? "Modifier" : "Nouveau terme") + "</small><h2>" + (e ? esc(e.t) : "Ajouter au glossaire") + '</h2></div><button class="netx" onclick="$(\'glsh\').remove()" aria-label="Fermer">✕</button></div>' +
    '<label class="f">Terme</label><input type="text" id="glet" value="' + esc(e ? e.t : "") + '">' +
    '<label class="f">Définition</label><textarea id="gled" rows="4">' + esc(e ? e.d : "") + "</textarea>" +
    '<div class="r" style="margin-top:14px"><button class="b p" onclick="gloSave(' + (e ? "'" + esc(e.n).replace(/'/g, "\\'") + "'" : "") + ')">Enregistrer</button>' + (e ? '<button class="b" onclick="gloHide(\'' + esc(e.n).replace(/'/g, "\\'") + '\')">Retirer du glossaire</button>' : "") + "</div></div>";
}
function gloSave(old) {
  const t = ($("glet").value || "").trim(),
    d = ($("gled").value || "").trim();
  if (!t) return toast("Écris le terme.");
  S.glo = S.glo || {};
  if (old && old != nz(t)) S.glo[old] = { hide: 1 };
  S.glo[nz(t)] = { t, d };
  GLO = null;
  save();
  $("glsh").remove();
  render();
  toast("Glossaire mis à jour ✓");
}
function gloHide(n) {
  S.glo = S.glo || {};
  S.glo[n] = { hide: 1 };
  GLO = null;
  save();
  $("glsh").remove();
  render();
}
// quiz : la définition est posée, il faut retrouver le terme (comme des flashcards)
function gloQuiz() {
  const L = gloBuild().filter((e) => e.d && gloKind(e) != "3d" && (!R.gf || R.gf == "tout" || (R.gf.startsWith("m:") && e.mid == R.gf.slice(2)) || (R.gf == "fav" && (S.glof || []).includes(e.n))));
  if (!L.length) return toast("Pas encore de définition à réviser.");
  const pick = L.sort(() => Math.random() - 0.5).slice(0, 15).map((e, i) => ({ id: "glq" + i, ch: e.ch || (S.chap[0] || {}).id, recto: e.d.replace(new RegExp(e.t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), "▢▢▢"), verso: e.t, gl: e.n }));
  window.GLQUIZ = 1;
  go("cards");
  start("cards", pick);
}
// mots ratés au quiz → « Difficiles »
if (typeof rate == "function") {
  const _rate = rate;
  rate = function (g) {
    try {
      const it = R.q && R.q[R.i];
      if (it && it.gl) {
        S.glod = (S.glod || []).filter((x) => x != it.gl);
        if (g === 1) S.glod.push(it.gl);
      }
    } catch (e) {}
    return _rate.apply(this, arguments);
  };
}
// dans un livret : les termes du glossaire, touchés, montrent leur définition dans une bulle
function gloLinkify() {
  const art = document.querySelector("#app .art");
  if (!art || art.dataset.glo) return;
  art.dataset.glo = 1;
  const terms = gloBuild().filter((e) => e.d && gloKind(e) != "3d" && e.n.length >= 4).sort((a, b) => b.n.length - a.n.length).slice(0, 400);
  if (!terms.length) return;
  const done = new Set();
  const walk = (node) => {
    if (node.nodeType == 3) {
      const txt = node.nodeValue,
        low = txt.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      if (low.length < 4 || txt.length !== low.length) return;
      for (const e of terms) {
        if (done.has(e.n)) continue;
        const i = low.indexOf(e.n);
        if (i < 0 || (i > 0 && /[a-z0-9]/.test(low[i - 1])) || /[a-z0-9]/.test(low[i + e.n.length] || "")) continue;
        done.add(e.n);
        const sp = document.createElement("span");
        sp.className = "glt";
        sp.dataset.n = e.n;
        sp.textContent = txt.slice(i, i + e.n.length);
        const after = node.splitText(i);
        after.nodeValue = after.nodeValue.slice(e.n.length);
        node.parentNode.insertBefore(sp, after);
        walk(after);
        return;
      }
    } else if (node.nodeType == 1 && !/^(BUTTON|A|H1|H3|SVG|CANVAS|SPAN)$/i.test(node.tagName) && !node.classList.contains("at3dbar")) [...node.childNodes].forEach(walk);
  };
  art.querySelectorAll("p, li, blockquote, td").forEach(walk);
  art.onclick = (ev) => {
    const t = ev.target.closest(".glt");
    document.querySelectorAll(".glbub").forEach((x) => x.remove());
    if (!t) return;
    const e = gloFind(t.dataset.n);
    if (!e) return;
    const b = document.createElement("div");
    b.className = "glbub";
    b.innerHTML = "<b>" + esc(e.t) + "</b><p>" + esc(e.d.length > 220 ? e.d.slice(0, 220) + "…" : e.d) + '</p><button onclick="gloSheet(\'' + esc(e.n).replace(/'/g, "\\'") + '\')">Ouvrir la fiche ›</button>';
    document.body.appendChild(b);
    const r = t.getBoundingClientRect(),
      w = Math.min(320, innerWidth - 24);
    b.style.width = w + "px";
    b.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)) + "px";
    b.style.top = r.bottom + 8 + scrollY + "px";
  };
}
function gloEmptyArt() {
  return '<svg viewBox="0 0 120 120" class="emart" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M60 8 L72 30 L96 24 L90 48 L112 60 L90 72 L96 96 L72 90 L60 112 L48 90 L24 96 L30 72 L8 60 L30 48 L24 24 L48 30 Z" opacity=".35"/><circle cx="60" cy="60" r="26" opacity=".5"/><path d="M50 52h20M50 60h20M50 68h12" stroke-linecap="round"/></g></svg>';
}
