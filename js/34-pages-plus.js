// ================= Cours (bibliothèque), réglages de session, accueil de l'atlas =================
const plx = (n, a, b) => n + " " + (n > 1 ? b : a);

// ---------- Cours : la bibliothèque ----------
function ueProg(mid, cc) {
  const st = cc.filter((c) => S.jm && S.jm[c.id]).length;
  return '<i class="uep"><b style="width:' + (cc.length ? Math.round((st / cc.length) * 100) : 0) + '%"></b></i>' + st + "/" + cc.length + " commencés";
}
function coursHero() {
  const lc = S.courses.find((x) => x.id === S.lc),
    nl = S.courses.length,
    mins = S.courses.reduce((a, x) => a + (x.pdf && !x.texte ? 10 : Math.max(1, Math.round((x.texte || "").split(/\s+/).length / 200))), 0),
    st = S.chap.filter((c) => S.jm && S.jm[c.id]).length,
    m = lc ? mof(lc) : null,
    ch = lc ? CH(lc.ch) : null;
  return (
    '<div class="lib"><div class="libt"><span class="libk">' + icn("book") + " Ta bibliothèque</span><h1>Cours</h1>" +
    '<div class="libn"><span><b>' + S.chap.length + "</b>chapitres</span><span><b>" + nl + "</b>livrets</span><span><b>" + (mins >= 60 ? Math.round(mins / 60) + " h" : mins + " min") + "</b>de lecture</span><span><b>" + st + "</b>commencés</span></div>" +
    (typeof offBar == "function" ? offBar() : "") +
    "</div>" +
    (lc
      ? '<button class="libb" style="--sc:' + m.couleur + '" onclick="R={id:\'' + lc.id + "'};render();scrollTo(0,0)\">" +
        '<span class="libbc"><small>' + esc(m.nom) + "</small><b>" + esc(lc.titre) + "</b><em>" + esc(ch ? ch.titre : "") + "</em></span>" +
        '<span class="libbt">' + icn("play") + " Reprendre la lecture</span></button>"
      : '<div class="libb libb0"><span class="libbc"><small>MedRevise</small><b>Ouvre un livret pour commencer</b></span></div>') +
    "</div>"
  );
}
function coursShelf() {
  const rec = (S.lcs || [S.lc]).map((id) => S.courses.find((x) => x.id === id)).filter(Boolean).slice(1, 9);
  let D = null;
  try {
    D = S.chap.length ? jPlan(1).days[0] : null;
  } catch (e) {}
  const today = D ? D.rev.concat(D.neu).filter((r) => !r.done).slice(0, 6) : [];
  return (
    (today.length
      ? '<h3 class="libh">À lire maintenant' + (today.length > 1 ? ' <button class="lnk libmore" onclick="go(&#39;plan&#39;)">et ' + (today.length - 1) + " autre" + (today.length > 2 ? "s" : "") + " au programme</button>" : "") + '</h3><div class="libtd">' +
        today
          .slice(0, 1)
          .map((r) => {
            const c = r.c,
              m = M(c.mid),
              lv = S.courses.find((x) => x.ch === c.id);
            return (
              '<button style="--sc:' + m.couleur + '" onclick="' + (lv ? "R={id:'" + lv.id + "'};render();scrollTo(0,0)" : "openSyn('" + c.id + "')") + '"><small>' + (r.k !== undefined && D.rev.includes(r) ? "Rappel " + jLab(r.k) : "Nouveau · J0") + "</small><b>" + esc(c.titre) + "</b><em>" + esc(m.nom) + "</em>" + obSvg("openbook") + "</button>"
            );
          })
          .join("") +
        "</div>"
      : "") +
    (rec.length
      ? '<h3 class="libh">Lus récemment</h3><div class="libsh">' +
        rec
          .map((x) => {
            const m = mof(x);
            return '<button class="libsp" style="--sc:' + m.couleur + '" onclick="R={id:\'' + x.id + "'};render();scrollTo(0,0)\"><i>" + ICO(m) + "</i><b>" + esc(x.titre) + "</b><small>" + esc(m.nom) + "</small></button>";
          })
          .join("") +
        "</div>"
      : "")
  );
}

// ---------- Réglages d'une session (QCM et flashcards) ----------
const segc = (a, cur, fn) =>
  '<div class="segc">' + a.map((x) => '<button class="' + (String(cur) === String(x[0]) ? "on" : "") + '" onclick="' + fn + "('" + x[0] + "')\">" + x[1] + "</button>").join("") + "</div>";
const tgl = (on, fn) => '<button class="tgl' + (on ? " on" : "") + '" role="switch" aria-checked="' + !!on + '" onclick="' + fn + "('" + (on ? 0 : 1) + "')\"><i></i></button>";
const crow = (ic, t, ctl, note) => '<div class="xrw' + (ctl.includes("segc") ? " xs" : "") + '"><span class="xrwi">' + icn(ic) + '</span><div class="xrwt"><b>' + t + "</b>" + (note ? "<small>" + note + "</small>" : "") + "</div>" + ctl + "</div>";
function subjTiles(k) {
  const cnt = (f) => {
      const o = R.f;
      R.f = f;
      const n = pick(k).length;
      R.f = o;
      return n;
    },
    cur = R.f || "",
    tile = (f, ic, t, sub, col, n, ue) =>
      '<button class="stl' + (cur === f || (ue && cur.startsWith("c:") && CH(cur.slice(2)).mid === ue) ? " on" : "") + '" style="--sc:' + col + '" onclick="' + (ue ? "R.ue='" + ue + "';" : "R.ue='';") + "sf('" + f + "')\">" +
      '<span class="stli">' + ic + "</span><b>" + t + "</b><small>" + sub + '</small><em>' + n + "</em></button>";
  let h =
    '<div class="stg">' +
    tile("", icn("shuffle"), "Tout mélangé", "Toutes les UE", "var(--ac)", cnt("")) +
    (k == "qcm"
      ? tile("due", icn("clock"), "À revoir", "Répétition espacée", "#e9a23b", cnt("due")) + tile("err", icn("alert"), "Mes erreurs", "Carnet d’erreurs", "#e5484d", cnt("err"))
      : "") +
    (k == "qcm" && typeof atlasQcmCount == "function" && atlasOk() && atlasQcmCount() ? tile("atl", icn("heart"), "Anatomie 3D", "D’après tes atlas", "#2a9d8f", atlasQcmCount()) : "") +
    S.mat.map((m) => tile("m:" + m.id, ICO(m), esc(m.nom), plx(S.chap.filter((c) => c.mid === m.id).length, "chapitre", "chapitres"), m.couleur, cnt("m:" + m.id), m.id)).join("") +
    "</div>";
  const ue = R.ue && S.mat.find((m) => m.id === R.ue);
  if (ue && (cur === "m:" + ue.id || cur.startsWith("c:")))
    h +=
      '<div class="stch" style="--sc:' + ue.couleur + '"><small>Affiner : un chapitre de ' + esc(ue.nom) + "</small><div>" +
      '<button class="' + (cur === "m:" + ue.id ? "on" : "") + '" onclick="sf(\'m:' + ue.id + '\')">Toute l’UE</button>' +
      S.chap
        .filter((c) => c.mid === ue.id)
        .map((c) => '<button class="' + (cur === "c:" + c.id ? "on" : "") + '" onclick="sf(\'c:' + c.id + "')\">" + esc(c.titre) + " <i>" + cnt("c:" + c.id) + "</i></button>")
        .join("") +
      "</div></div>";
  return h;
}
// banque vide : une copie blanche (QCM) ou des fiches vierges (cartes), et deux chemins
function emptyBank(q) {
  const art = q
    ? '<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="22" y="10" width="62" height="80" rx="5" fill="#fbf8f0" transform="rotate(-5 53 50)"/><g transform="rotate(-5 53 50)" stroke-linecap="round"><path d="M32 12v76" stroke="rgba(255,59,48,.5)" stroke-width="1.4"/><path d="M36 28h40M36 40h40M36 52h40M36 64h40M36 76h26" stroke="rgba(10,132,255,.18)" stroke-width="1.4"/></g><g transform="rotate(38 82 54)"><rect x="76" y="14" width="10" height="64" rx="2.5" fill="#5e5ce6"/><rect x="76" y="14" width="10" height="9" rx="2.5" fill="#3634a3"/><path d="M76 78h10l-5 11z" fill="#f2d3a2"/><path d="M79.600 85.500h2.800L81 89z" fill="#333"/></g></svg>'
    : '<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="24" y="22" width="66" height="46" rx="6" fill="#e9e4d6" transform="rotate(-9 57 45)"/><rect x="28" y="26" width="66" height="46" rx="6" fill="#f3efe3" transform="rotate(-3 61 49)"/><rect x="32" y="30" width="66" height="46" rx="6" fill="#fbf8f0"/><path d="M40 44h50M40 54h50M40 64h30" stroke="rgba(10,132,255,.18)" stroke-width="1.4" stroke-linecap="round"/><circle cx="96" cy="30" r="13" fill="#ff9f0a"/><path d="M96 24v12M90 30h12" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>';
  return (
    '<div class="ebk"><div class="ebka">' + art + "</div><b>" + (q ? "Ta copie est encore blanche" : "Ton paquet est vide") + "</b><p>" +
    (q ? "Importe tes QCM ou écris le premier : ils arrivent ici, rangés par UE." : "Importe tes flashcards ou crée la première : la répétition espacée s’occupe du reste.") + "</p>" +
    '<div class="ebkb"><button class="big" onclick="go(\'add\');R={add:\'json\'};render()">' + icn("file") + " Importer un fichier</button>" +
    '<button class="b" onclick="go(\'add\');R={add:\'' + (q ? "qcm" : "card") + '\'};render()">' + (q ? "Écrire un QCM" : "Créer une carte") + "</button></div></div>"
  );
}
function intro2(k) {
  const q = k == "qcm",
    c = R.f == "atl" && q && typeof atlasQcmCount == "function" ? atlasQcmCount() : pick(k).length,
    ex = R.mode == "exam",
    vf = R.mode == "vf",
    tm = ex ? "t" : R.tm || "n",
    n = R.n ?? 10,
    nn = n ? Math.min(n, c) : c,
    md = q ? { train: "Entraînement", exam: "Examen blanc", vf: "Vrai ou faux" }[R.mode || "train"] : R.due === false ? "Toutes les cartes" : "Cartes à réviser";
  let rows =
    crow(q ? "exam" : "cards", "Nombre de " + (q ? "questions" : "cartes"), segc([[5, "5"], [10, "10"], [20, "20"], [0, "Tout"]], n, "sn"));
  if (q && ANS().length)
    rows += crow("file", "Annales", '<select class="csel" onchange="san(this.value)">' + [["", "Toutes"]].concat(ANS().map((a, i) => [i, esc(a)])).map((x) => '<option value="' + x[0] + '"' + (String(R.an ? ANS().indexOf(R.an) : "") === String(x[0]) ? " selected" : "") + ">" + x[1] + "</option>").join("") + "</select>");
  if (q && !vf) {
    rows +=
      crow("grad", "Notation", segc([[1, "Barème"], [0, "Tout ou rien"]], S.bm === false ? 0 : 1, "sbm"),
        S.bm === false ? "1 point seulement sans aucune faute." : "Barème " + (S.bt || [1, 0.5, 0.2]).map(pf).join(" · ") + " · 0 selon le nombre de fautes.") +
      crow("target", "Niveau de confiance", tgl(R.cf, "scf"), "Indique ta certitude : l’app repère les « faux sûrs ».") +
      (ex ? "" : crow("clock", "Chronomètre", segc([["n", "Aucun"], ["q", "Par question"], ["t", "Total"]], tm, "ct")));
    if (tm == "q") rows += crow("clock", "Temps par question", segc([[15, "15 s"], [30, "30 s"], [45, "45 s"], [60, "60 s"]], R.tv, "sv"));
    if (tm == "t") rows += crow("clock", "Temps total", segc([[5, "5"], [10, "10"], [20, "20"], [30, "30"], [60, "60 min"]], R.tv, "sv"));
  }
  if (q && typeof atlasQcmCount == "function" && atlasOk() && atlasQcmCount())
    rows += crow("heart", "QCM d’anatomie 3D", tgl(S.atqmix !== false, "saqm"), "Environ 1 question sur 5 tirée de tes atlas dans « Tout mélangé ».");
  if (!q)
    rows += crow("clock", "Cartes", segc([["1", "À réviser"], ["0", "Toutes"]], R.due === false ? "0" : "1", "sd"),
      R.due === false ? "Toutes les cartes du sujet, nouvelles ou déjà vues." : "À revoir aujourd’hui + " + (S.ncd ?? 20) + " nouvelles par jour.");
  rows += crow("focus", "Mode focus", tgl(S.sfo !== 0, "sfoS"), "Pendant la session, les barres disparaissent : seulement la question.");
  if (!(q ? S.qcm : S.cards || []).length) return '<h2 class="ti">' + (q ? "QCM" : "Flashcards") + "</h2>" + emptyBank(q);
  const note = ex ? "Pas de correction pendant l’épreuve : note /20 et correction à la fin." : vf ? "Chaque proposition est jugée seule. Ces sessions ne comptent pas dans ta courbe de notes." : "";
  return (
    '<h2 class="ti">' + (q ? "QCM" : "Flashcards") + "</h2>" + (R.done || "") +
    '<div class="cfg"><div class="cfgh"><b>1</b><span>Choisis ton sujet</span></div>' + subjTiles(k) +
    '<div class="cfgh"><b>2</b><span>Règle ta session</span></div><div class="cgrp">' + rows + "</div>" + (note ? '<p class="cnote">' + note + "</p>" : "") +
    '<div class="cgo"><div><small>' + esc(md) + "</small><b>" + plx(nn, q ? "question" : "carte", q ? "questions" : "cartes") + " · " + esc(R.f ? lab(R.f) : "Tout mélangé") + "</b></div>" +
    '<button class="big" ' + (c ? "" : "disabled ") + "onclick=\"start('" + k + "')\">" + icn("play") + " C’est parti</button></div></div>"
  );
}

// ---------- Atlas : l'accueil ----------
function atlasHero() {
  const rec = atlasLS("mr_atlas_rec", []).map((id) => ATL.models.find((m) => m.id == id)).filter(Boolean),
    last = rec[0],
    feat = last || ATL.models.find((m) => m.id == "coeur") || ATL.models[0],
    np = typeof ATL_PMODS == "object" ? Object.keys(ATL_PMODS).length : 0,
    nm = ATL.models.length;
  (window.requestIdleCallback || ((f) => setTimeout(f, 200)))(() => atlasDay());
  return (
    '<div class="ath"><div class="atht"><span class="athk">Laboratoire d’anatomie</span><h1>Atlas 3D</h1>' +
    "<p>Tourne, écarte, coupe et interroge chaque structure, comme si tu l’avais devant toi.</p>" +
    '<div class="athn"><span><b>' + nm + "</b>atlas</span>" + (np ? "<span><b>" + np + "</b>pathologies</span>" : "") + '<span><b id="athns">…</b>structures</span></div>' +
    '<div class="atgs"><input id="atgsq" type="search" placeholder="Chercher une structure (nerf médian, mitrale…)" oninput="atlasSearchAll(this.value)" autocomplete="off"><div id="atgsr" hidden></div></div>' +
    "</div>" +
    (feat
      ? '<button class="athv" onclick="atlasGo(\'' + feat.id + "')\"><span class=\"athr\"><i></i><i></i><span class=\"athim\">" + atlasThumb(feat.id) + "</span></span>" +
        "<small>" + (last ? "Continuer" : "Commencer par") + "</small><b>" + esc(feat.titre) + "</b></button>"
      : "") +
    '<div class="athd" id="athday"></div></div>'
  );
}
async function atlasDay() {
  if (!ATL.noms) {
    try {
      ATL.noms = await (await fetch("vendor/atlas-noms.json")).json();
    } catch (e) {
      ATL.noms = {};
    }
  }
  const box = $("athday"),
    ns = $("athns");
  const ids = ATL.models.map((m) => m.id).filter((id) => (ATL.noms[id] || []).length);
  if (ns) ns.textContent = new Set(ids.flatMap((id) => ATL.noms[id])).size.toLocaleString("fr-FR");
  if (!box || !ids.length) return;
  let h = 0;
  for (const ch of day()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const id = ids[h % ids.length],
    l = ATL.noms[id].filter((t) => t.length > 6 && t.length < 40),
    t = l[(h >>> 7) % Math.max(1, l.length)] || ATL.noms[id][0],
    m = ATL.models.find((x) => x.id == id);
  box.innerHTML =
    '<small>' + icn("star") + " Structure du jour</small><b>" + esc(t) + "</b><span>Atlas " + esc(m.titre) + "</span>" +
    '<button class="athgo" onclick="atlasGo(\'' + id + "'," + JSON.stringify(t).replace(/"/g, "&quot;") + ')">' + icn("atlas") + ' Voir en 3D</button>';
}

// ---------- petits détails animés après chaque affichage : chiffres qui défilent, apparition en cascade ----------
const mrCalm = () => S.anim === 0 || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
let mrLastTab = null;
const mrSeen = new Set();
function mrFx() {
  if (mrCalm()) return;
  const fresh = tab !== mrLastTab;
  mrLastTab = tab;
  if (!fresh) return;
  // les entrées animées ne se jouent qu'à la première visite de chaque page dans la session
  const seen = mrSeen.has(tab);
  document.documentElement.classList.toggle("mrseen", seen);
  if (seen) return;
  mrSeen.add(tab);
  document.querySelectorAll(".hxn[data-n], .prkpi b, .libn b, .athn b").forEach((el) => {
    const txt = el.textContent,
      m = txt.match(/^(\D*)(\d(?:[\d\s  ]*\d)?)(.*)$/);
    if (!m) return;
    const end = +m[2].replace(/\D/g, "");
    if (!end || end > 99999) return;
    const t0 = performance.now(),
      D = 700 + Math.min(500, end * 4);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / D),
        e = 1 - Math.pow(1 - k, 3);
      el.textContent = m[1] + Math.round(end * e).toLocaleString("fr-FR") + m[3];
      if (k < 1 && el.isConnected) requestAnimationFrame(step);
      else el.textContent = m[1] + end.toLocaleString("fr-FR") + m[3];
    };
    requestAnimationFrame(step);
  });
  const a = $("app");
  if (a) [...a.children].slice(0, 10).forEach((c, i) => (c.style.setProperty("--si", i), c.classList.add("mrsi")));
}
if (typeof render == "function") {
  const _mrRender = render;
  render = function () {
    const r = _mrRender.apply(this, arguments);
    try {
      mrFocus();
      mrFx();
    } catch (e) {}
    return r;
  };
}

const sfoS = (x) => {
  S.sfo = +x;
  save();
  render();
};
// mode focus : pendant une session, l'interface s'efface autour de la question
function mrFocus() {
  const on = !!(R && R.run) && S.sfo !== 0;
  document.body.classList.toggle("sess", on);
}
