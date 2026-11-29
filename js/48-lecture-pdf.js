// ===== Lecture audio des livrets en PDF =====
// Le texte est pris dans le PDF page par page : lignes regroupées en paragraphes, titres repérés
// à leur taille, puces, mots coupés recollés. La phrase lue est surlignée sur la page (calque de texte)
// et la lecture passe toute seule à la page suivante.
async function ttsPdfPage(p) {
  const pg = await PD.doc.getPage(p),
    tc = await pg.getTextContent(),
    items = tc.items.filter((x) => x.str !== "");
  // même ordre que les <span> du calque de texte (un par morceau non vide)
  const lines = [];
  items.forEach((it, idx) => {
    const y = it.transform[5],
      h = Math.abs(it.transform[3]) || it.height || 10,
      L = lines[lines.length - 1];
    if (L && Math.abs(L.y - y) < Math.max(L.h, h) * 0.55) {
      L.parts.push([it.str, idx]);
      L.h = Math.max(L.h, h);
      L.x1 = Math.max(L.x1, it.transform[4] + (it.width || 0));
    } else lines.push({ y, h, x: it.transform[4], x1: it.transform[4] + (it.width || 0), parts: [[it.str, idx]] });
  });
  if (!lines.length) return [];
  const hs = lines.map((l) => l.h).sort((a, b) => a - b),
    med = hs[Math.floor(hs.length / 2)] || 10,
    maxW = Math.max(...lines.map((l) => l.x1 - l.x)),
    paras = [];
  let cur = null;
  const bullet = /^\s*([•▪◦●○■□➢➤►\-–—*]|\d+[.)]|[a-z][.)])\s+/;
  lines.forEach((l, i) => {
    const txt = l.parts.map((p) => p[0]).join("").trim();
    if (!txt) return;
    const head = l.h > med * 1.22 && txt.length < 110,
      prev = lines[i - 1],
      gap = prev ? Math.abs(prev.y - l.y) : 0,
      prevTxt = prev ? prev.parts.map((p) => p[0]).join("").trim() : "",
      shortPrev = prev && prev.x1 - prev.x < maxW * 0.72 && /[.:!?;)»]$/.test(prevTxt),
      brk = !cur || head || cur.k == "h1" || gap > Math.max(l.h, prev ? prev.h : l.h) * 1.75 || bullet.test(txt) || shortPrev || Math.abs(l.h - (prev ? prev.h : l.h)) > med * 0.25;
    if (brk) {
      cur = { k: head ? "h1" : bullet.test(txt) ? "li" : "p", txt: "", map: [] };
      paras.push(cur);
    } else if (cur.txt.endsWith("-") && /^[a-zà-ÿ]/.test(txt)) cur.txt = cur.txt.slice(0, -1);
    else if (cur.txt && !cur.txt.endsWith(" ")) cur.txt += " ";
    l.parts.forEach(([str, idx]) => {
      cur.map.push([cur.txt.length, idx]);
      cur.txt += str;
    });
  });
  const segs = [],
    itemsIn = (map, a, b) => map.filter((m, j) => m[0] < b && (j + 1 < map.length ? map[j + 1][0] : 1e9) > a).map((m) => m[1]);
  paras.forEach((P) => {
    const t = P.txt.replace(/\s+/g, " ").trim();
    if (!t || /^\d{1,3}$/.test(t)) return; // numéro de page seul
    if (P.k == "h1") return segs.push({ t, k: "h1", pg: p, it: P.map.map((m) => m[1]), end: 1 });
    let from = 0;
    const sents = ttsSplit(P.txt);
    sents.forEach((sn, j) => {
      const a = P.txt.indexOf(sn, from);
      from = a >= 0 ? a + sn.length : from;
      segs.push({ t: P.k == "li" ? sn.replace(bullet, "") : sn, k: P.k == "li" ? "li" : "p", pg: p, it: itemsIn(P.map, Math.max(0, a), a + sn.length), end: j == sents.length - 1 ? 1 : 0 });
    });
  });
  const chars = segs.reduce((a, x) => a + x.t.length, 0);
  if (chars < 60) segs.unshift({ t: "Page " + p + " : surtout un schéma. Regarde l'écran.", k: "img", pg: p, it: [], end: 1 });
  return segs;
}
async function ttsPdfStart(fromItem) {
  if (!PD || !PD.doc || PD.id !== R.id) return toast("Le PDF se charge encore, réessaie dans un instant");
  const p = (S.pp || {})[PD.id] || 1;
  TTS.pdf = true;
  TTS.cid = R.id;
  TTS.page = p;
  TTS.segs = await ttsPdfPage(p);
  TTS.on = true;
  TTS.play = true;
  TTS.i = 0;
  if (fromItem != null) {
    const j = TTS.segs.findIndex((s) => s.it.includes(fromItem));
    if (j >= 0) TTS.i = j;
  }
  speechSynthesis.cancel();
  if (!TTS.segs.length) return ttsPdfNext(TTS.gen);
  ttsSpeak();
}
// appelée avant chaque phrase : page changée à la main, ou fin de page
function ttsPdfCheck(g) {
  if (!PD || PD.id !== TTS.cid) return false;
  const p = (S.pp || {})[PD.id] || 1;
  if (p != TTS.page) {
    TTS.page = p;
    ttsPdfPage(p).then((sg) => {
      if (g != TTS.gen || !TTS.play) return;
      TTS.segs = sg;
      TTS.i = 0;
      sg.length ? ttsSpeak() : ttsPdfNext(g);
    });
    return true;
  }
  if (TTS.i >= TTS.segs.length) {
    ttsPdfNext(g);
    return true;
  }
  return false;
}
async function ttsPdfNext(g) {
  const n = PD.doc.numPages;
  if (TTS.page >= n) {
    TTS.play = false;
    ttsMark(null);
    ttsBar();
    return toast("Fin du livret");
  }
  const p = TTS.page + 1;
  await pdfGo(p);
  TTS.page = p;
  const sg = await ttsPdfPage(p);
  if (g != TTS.gen || !TTS.play) return;
  TTS.segs = sg;
  TTS.i = 0;
  setTimeout(() => g == TTS.gen && TTS.play && (sg.length ? ttsSpeak() : ttsPdfNext(g)), 700);
}
function ttsPdfMark(sg) {
  const tl = $("ptl");
  if (!tl) return;
  const spans = [...tl.children].filter((e) => e.tagName == "SPAN");
  let first = null;
  sg.it.forEach((i) => {
    const s = spans[i];
    if (s) {
      s.classList.add("ttsw");
      first = first || s;
    }
  });
  if (first && !document.body.classList.contains("pf")) {
    const b = first.getBoundingClientRect();
    if (b.top < 90 || b.bottom > innerHeight - 170) first.scrollIntoView({ behavior: S.anim === 0 ? "auto" : "smooth", block: "center" });
  }
}
// toucher une ligne du PDF pendant la lecture : on repart de là
function ttsPdfMount() {
  const tl = $("ptl"),
    box = $("pdfv");
  if (!box || box.dataset.tts) return;
  box.dataset.tts = 1;
  box.addEventListener("click", (e) => {
    if (!TTS.on || !TTS.pdf || String(getSelection())) return;
    const sp = e.target.closest("#ptl > span");
    if (!sp) return;
    const idx = [...$("ptl").children].filter((x) => x.tagName == "SPAN").indexOf(sp);
    const j = TTS.segs.findIndex((s) => s.it.includes(idx));
    if (j < 0) return;
    TTS.i = j;
    TTS.play = true;
    speechSynthesis.cancel();
    ttsSpeak();
  });
}
