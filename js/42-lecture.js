// ===== Lecture audio des livrets (synthèse vocale du navigateur) =====
// Découpe le livret en phrases, marque des pauses, annonce les titres, lit les tableaux
// ligne par ligne, développe les abréviations et ralentit sur le gras et les « À retenir ».
const TTS = { on: false, play: false, segs: [], i: 0, cid: null, tm: 0, gen: 0, voice: null };
const TTS_RATES = [0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75, 2];

// abréviations courantes en PASS (sensibles à la casse, mot entier)
const TTS_AB = {
  VG: "ventricule gauche", VD: "ventricule droit", OG: "oreillette gauche", OD: "oreillette droite",
  IVA: "artère interventriculaire antérieure", IVP: "artère interventriculaire postérieure",
  NAV: "nœud auriculo-ventriculaire", NS: "nœud sinusal", FC: "fréquence cardiaque", FR: "fréquence respiratoire",
  PA: "pression artérielle", PAM: "pression artérielle moyenne", TA: "tension artérielle", HTA: "hypertension artérielle",
  ECG: "électrocardiogramme", EEG: "électroencéphalogramme", IDM: "infarctus du myocarde", AVC: "accident vasculaire cérébral",
  SNC: "système nerveux central", SNP: "système nerveux périphérique", SNA: "système nerveux autonome",
  VCI: "veine cave inférieure", VCS: "veine cave supérieure", Ao: "aorte", AP: "artère pulmonaire", TP: "tronc pulmonaire",
  VES: "volume d'éjection systolique", DC: "débit cardiaque", GR: "globules rouges", GB: "globules blancs",
  Hb: "hémoglobine", LCR: "liquide céphalo-rachidien", LCS: "liquide cérébro-spinal", ADH: "hormone antidiurétique",
  TSH: "T S H", ACTH: "A C T H", RE: "réticulum endoplasmique", REG: "réticulum endoplasmique granuleux",
  REL: "réticulum endoplasmique lisse", MEC: "matrice extracellulaire", AG: "appareil de Golgi",
  UE: "U E", PASS: "pass", LAS: "las", QCM: "Q C M", ex: "par exemple", cf: "voir", vs: "versus",
  env: "environ", càd: "c'est-à-dire", cad: "c'est-à-dire", etc: "et cetera", bpm: "battements par minute",
  mmHg: "millimètres de mercure", mL: "millilitres", ml: "millilitres", dL: "décilitres", µm: "micromètres",
  nm: "nanomètres", mm: "millimètres", cm: "centimètres", kg: "kilogrammes", mg: "milligrammes", "mmol/L": "millimoles par litre",
  "g/L": "grammes par litre", "L/min": "litres par minute",
};
const TTS_SY = [
  [/\s*(→|⟶|->|=>)\s*/g, " donne "], [/\s*(⇒|⟹)\s*/g, " entraîne "], [/\s*(⇔|↔)\s*/g, " équivaut à "],
  [/\s*≈\s*/g, " environ "], [/\s*~\s*(?=\d)/g, " environ "], [/\s*≥\s*/g, " supérieur ou égal à "], [/\s*≤\s*/g, " inférieur ou égal à "],
  [/\s*≠\s*/g, " différent de "], [/\s+>\s+/g, " supérieur à "], [/\s+<\s+/g, " inférieur à "], [/\s*±\s*/g, " plus ou moins "],
  [/↑\s*/g, "augmentation de "], [/↓\s*/g, "diminution de "], [/\s*×\s*/g, " fois "], [/(\d)\s*%/g, "$1 pour cent"],
  [/\+\+/g, " fortement "], [/\s\+\s/g, " plus "], [/\s=\s/g, " égale "], [/°C/g, " degrés"], [/(\d)\s*°/g, "$1 degrés"],
  [/\bα\b|α-/g, "alpha "], [/\bβ\b|β-/g, "bêta "], [/\bγ\b|γ-/g, "gamma "], [/\bδ\b|δ-/g, "delta "], [/µ/g, "micro"],
  [/Ca2\+|Ca\+\+/g, "calcium"], [/Na\+/g, "sodium"], [/K\+/g, "potassium"], [/Cl-|Cl−/g, "chlorure"], [/H\+/g, "proton"],
  [/O2\b/g, "oxygène"], [/CO2\b/g, "C O 2"], [/\s*\/\s*/g, " sur "], [/[|*_#`]/g, " "], [/\s*\(\s*/g, ", "], [/\s*\)\s*/g, ", "],
  [/\s*;\s*/g, ", "], [/\s{2,}/g, " "],
];
function ttsSay(t) {
  let s = " " + String(t || "") + " ";
  const ks = Object.keys(TTS_AB).sort((a, b) => b.length - a.length);
  for (const k of ks) {
    const r = new RegExp("(^|[\\s(,;:’'«])" + k.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&") + "\\.?(?=$|[\\s),;:.!?»])", "g");
    s = s.replace(r, "$1" + TTS_AB[k]);
  }
  for (const [r, v] of TTS_SY) s = s.replace(r, v);
  return s.replace(/,\s*([,.:!?])/g, "$1").replace(/^\s*,\s*/, "").trim();
}

// voix française la plus naturelle disponible
function ttsVoices() {
  return (window.speechSynthesis ? speechSynthesis.getVoices() : []).filter((v) => /^fr/i.test(v.lang));
}
function ttsPickVoice() {
  const vs = ttsVoices();
  if (!vs.length) return null;
  if (S && S.ttsv) {
    const v = vs.find((x) => x.name == S.ttsv);
    if (v) return v;
  }
  const sc = (v) =>
    (/premium|enhanced|natural|neural|online/i.test(v.name) ? 8 : 0) +
    (/google/i.test(v.name) ? 5 : 0) +
    (/amélie|amelie|audrey|thomas|marie|denise|henri|eloise|vivienne/i.test(v.name) ? 4 : 0) +
    (/fr-FR/i.test(v.lang) ? 2 : 0) +
    (v.localService ? 0 : 1);
  return vs.sort((a, b) => sc(b) - sc(a))[0];
}
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => (TTS.voice = ttsPickVoice());

// ---- découpage du livret en segments lisibles ----
function ttsSplit(t) {
  // découpe en phrases sans casser « 3,5 », « Dr. », « etc. », « ex. »
  const out = [],
    re = /[^.!?…]+(?:[.!?…]+(?=\s+[A-ZÉÈÀÂÎÔÛÇ0-9«(]|\s*$)|$)/g;
  let m,
    buf = "";
  const src = String(t).replace(/\s+/g, " ").trim();
  while ((m = re.exec(src))) {
    if (!m[0]) {
      re.lastIndex++;
      continue;
    }
    buf += m[0];
    if (/\b(ex|cf|env|Dr|Pr|etc|fig|vs|p)\.\s*$/i.test(buf) && re.lastIndex < src.length) continue;
    if (buf.trim()) out.push(buf.trim());
    buf = "";
  }
  if (buf.trim()) out.push(buf.trim());
  return out;
}
function ttsBuild() {
  const rd = document.querySelector("#app .rd"),
    segs = [];
  if (!rd) return segs;
  const push = (el, txt, k, extra) => {
    const t = String(txt || "").trim();
    if (t) segs.push(Object.assign({ el, t, k }, extra || {}));
  };
  const para = (el, k) => {
    const full = el.textContent;
    let from = 0;
    const bolds = [...el.querySelectorAll("b,strong")].map((b) => b.textContent.trim()).filter(Boolean);
    for (const s of ttsSplit(full)) {
      const at = full.indexOf(s, from);
      from = at >= 0 ? at + s.length : from;
      // le gras ralentit, sauf l'étiquette en tête de liste (« **Systole** : … »)
      const slow = arz || bolds.some((b) => s.includes(b) && !(s.startsWith(b) && /^\s*:/.test(s.slice(b.length))));
      push(el, s, arz ? "ar" : k, { a: at, slow });
    }
    if (segs.length) segs[segs.length - 1].end = 1;
  };
  let arz = false;
  for (const el of rd.children) {
    const tg = el.tagName;
    if (tg == "H3") arz = /retenir|essentiel|résumé|points? clés?/i.test(el.textContent);
    if (tg == "H3" || tg == "H4") push(el, el.textContent, tg == "H3" ? "h1" : "h2", { end: 1 });
    else if (tg == "UL" || tg == "OL") for (const li of el.children) para(li, "li");
    else if (tg == "BLOCKQUOTE") {
      const txt = el.textContent.trim();
      const ar = /^(à retenir|a retenir|important|attention|remarque)\s*:?/i.test(txt);
      if (!ar) push(el, "À retenir.", "ar", { pre: 1 });
      for (const s of ttsSplit(txt)) push(el, s, "ar", { slow: 1 });
      if (segs.length) segs[segs.length - 1].end = 1;
    } else if (el.classList.contains("tw")) {
      const rows = [...el.querySelectorAll("tr")];
      const head = rows[0] ? [...rows[0].children].map((c) => c.textContent.trim()) : [];
      push(el, "Tableau de " + rows.length + " lignes.", "tb", { row: rows[0], pre: 1 });
      rows.forEach((r, i) => {
        const cells = [...r.children].map((c) => c.textContent.trim());
        if (!i) return push(r, "Colonnes : " + cells.join(", ") + ".", "tr");
        const t = cells.map((c, j) => (j && head[j] ? head[j] + " : " + c : c)).filter((x) => x.replace(/[: ]/g, "")).join(". ");
        push(r, t + ".", "tr", { end: i == rows.length - 1 ? 1 : 0 });
      });
    } else if (tg == "P") {
      const txt = el.textContent.trim();
      const sm = txt.match(/^(schéma|schema|figure|fig\.)\s*\d*\s*[:.–-]\s*(.*)$/i);
      if (sm) push(el, "Schéma : " + sm[2], "img", { end: 1 });
      else if (/^(à retenir|a retenir)\s*:/i.test(txt)) {
        for (const s of ttsSplit(txt)) push(el, s, "ar", { slow: 1 });
        segs[segs.length - 1].end = 1;
      } else para(el, "p");
    }
  }
  // schémas ajoutés au livret (images sous le texte)
  const imgs = [...document.querySelectorAll("#app .split > div > img")];
  imgs.forEach((im, i) => push(im, "Schéma " + (imgs.length > 1 ? i + 1 : "") + (im.alt && im.alt != "Schéma" ? " : " + im.alt : "") + ". Regarde le schéma à l'écran.", "img", { end: 1 }));
  return segs;
}

// ---- surlignage de la phrase en cours ----
function ttsMark(sg) {
  document.querySelectorAll(".ttson").forEach((e) => e.classList.remove("ttson"));
  document.querySelectorAll("#ptl .ttsw").forEach((e) => e.classList.remove("ttsw"));
  if (sg && sg.pg && typeof ttsPdfMark == "function") return ttsPdfMark(sg);
  if (window.CSS && CSS.highlights) CSS.highlights.delete("tts");
  if (!sg || !sg.el || !sg.el.isConnected) return;
  sg.el.classList.add("ttson");
  if (sg.a >= 0 && window.CSS && CSS.highlights && window.Highlight) {
    try {
      const w = document.createTreeWalker(sg.el, NodeFilter.SHOW_TEXT);
      let pos = 0,
        n,
        r = new Range(),
        st = false;
      const A = sg.a,
        B = sg.a + sg.t.length;
      while ((n = w.nextNode())) {
        const L = n.nodeValue.length;
        if (!st && A < pos + L) {
          r.setStart(n, Math.max(0, A - pos));
          st = true;
        }
        if (st && B <= pos + L) {
          r.setEnd(n, Math.max(0, B - pos));
          break;
        }
        pos += L;
      }
      if (st) CSS.highlights.set("tts", new Highlight(r));
    } catch (e) {}
  }
  const b = sg.el.getBoundingClientRect();
  if (b.top < 90 || b.bottom > innerHeight - 170) sg.el.scrollIntoView({ behavior: S.anim === 0 ? "auto" : "smooth", block: "center" });
}

// ---- moteur ----
function ttsRate() {
  return S.ttsr || 1;
}
function ttsSpeak() {
  clearTimeout(TTS.tm);
  const g = ++TTS.gen;
  if (TTS.pdf && typeof ttsPdfCheck == "function" && ttsPdfCheck(g)) return;
  const sg = TTS.segs[TTS.i];
  if (!sg) {
    ttsMark(null);
    TTS.play = false;
    ttsBar();
    toast("Lecture terminée");
    return;
  }
  ttsMark(sg);
  ttsBar();
  const u = new SpeechSynthesisUtterance(ttsSay(sg.k == "h1" ? sg.t.replace(/^\d+[.)]\s*/, "") : sg.t));
  u.lang = "fr-FR";
  TTS.voice = TTS.voice || ttsPickVoice();
  if (TTS.voice) u.voice = TTS.voice;
  const r = ttsRate();
  u.rate = Math.min(2, r * (sg.k == "h1" || sg.k == "h2" ? 0.92 : sg.slow ? 0.86 : 1));
  u.pitch = sg.k == "h1" ? 0.92 : sg.k == "ar" ? 0.97 : 1;
  const next = () => {
    if (g != TTS.gen || !TTS.play) return;
    const base = sg.k == "h1" ? 950 : sg.k == "h2" ? 750 : sg.k == "img" ? 1100 : sg.end ? 650 : sg.pre ? 350 : sg.k == "tr" ? 450 : 260;
    TTS.i++;
    TTS.tm = setTimeout(() => g == TTS.gen && TTS.play && ttsSpeak(), base / Math.max(0.8, r));
  };
  u.onend = next;
  u.onerror = (e) => {
    if (e.error == "interrupted" || e.error == "canceled") return;
    next();
  };
  speechSynthesis.speak(u);
}
function ttsStart(at) {
  if (!window.speechSynthesis) return toast("La lecture audio n'est pas disponible sur ce navigateur");
  if (!document.querySelector("#app .rd") && $("pdfv") && typeof ttsPdfStart == "function") return ttsPdfStart();
  TTS.segs = ttsBuild();
  if (!TTS.segs.length) return toast("Rien à lire dans ce livret");
  TTS.cid = R.id;
  TTS.on = true;
  TTS.play = true;
  TTS.i = Math.max(0, Math.min(TTS.segs.length - 1, at || 0));
  speechSynthesis.cancel();
  ttsSpeak();
}
function ttsToggle() {
  if (!TTS.on) return ttsStart(ttsFirstVisible());
  if (TTS.play) {
    TTS.play = false;
    TTS.gen++;
    clearTimeout(TTS.tm);
    speechSynthesis.cancel();
    ttsBar();
  } else {
    TTS.play = true;
    speechSynthesis.cancel();
    ttsSpeak();
  }
}
function ttsJump(d) {
  if (!TTS.on) return;
  // saute au début du paragraphe précédent / suivant
  let i = TTS.i;
  const el = (TTS.segs[i] || {}).el;
  if (d > 0) while (i < TTS.segs.length - 1 && TTS.segs[i].el == el) i++;
  else {
    while (i > 0 && TTS.segs[i - 1].el == el) i--;
    if (i == TTS.i || TTS.i - i < 1) {
      i = Math.max(0, i - 1);
      const e2 = TTS.segs[i].el;
      while (i > 0 && TTS.segs[i - 1].el == e2) i--;
    }
  }
  TTS.i = i;
  TTS.play = true;
  speechSynthesis.cancel();
  ttsSpeak();
}
function ttsStop() {
  TTS.on = TTS.play = false;
  TTS.gen++;
  clearTimeout(TTS.tm);
  if (window.speechSynthesis) speechSynthesis.cancel();
  ttsMark(null);
  const b = $("ttsb");
  if (b) b.remove();
  document.body.classList.remove("ttsl");
}
function ttsSpeed() {
  const r = ttsRate(),
    i = TTS_RATES.findIndex((x) => Math.abs(x - r) < 0.01);
  S.ttsr = TTS_RATES[(i + 1) % TTS_RATES.length];
  save();
  if (TTS.play) {
    speechSynthesis.cancel();
    ttsSpeak();
  } else ttsBar();
}
function ttsFirstVisible() {
  if (!document.querySelector("#app .rd")) return 0;
  const segs = ttsBuild();
  const i = segs.findIndex((s) => s.el.getBoundingClientRect().bottom > 100);
  return i < 0 ? 0 : i;
}
function ttsVoiceSheet() {
  const vs = ttsVoices(),
    cur = (TTS.voice || ttsPickVoice() || {}).name;
  if (!vs.length) return toast("Aucune voix française installée sur cet appareil");
  ttsSheet(
    '<p class="m" style="margin:0 0 12px">Les voix « Premium » ou « Améliorée » sont les plus naturelles. Sur iPhone : Réglages → Accessibilité → Contenu énoncé → Voix → Français, pour en télécharger.</p><div class="ttsvl">' +
      vs
        .map(
          (v) =>
            '<button class="' +
            (v.name == cur ? "on" : "") +
            '" onclick="S.ttsv=' +
            JSON.stringify(v.name).replace(/"/g, "&quot;") +
            ';save();TTS.voice=ttsPickVoice();ttsTry()"><b>' +
            esc(v.name.replace(/\s*\(.*\)$/, "")) +
            "</b><small>" +
            esc(v.lang) +
            (v.localService ? "" : " · en ligne") +
            "</small>" +
            (v.name == cur ? icn("check") : "") +
            "</button>",
        )
        .join("") +
      "</div>",
  );
}
function ttsTry() {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance("Bonjour Ahmad, voici la voix qui lira tes livrets.");
  u.lang = "fr-FR";
  if (TTS.voice) u.voice = TTS.voice;
  u.rate = ttsRate();
  speechSynthesis.speak(u);
  ttsVoiceSheet();
}
function ttsSheet(h) {
  let o = $("ttssh");
  if (!o) {
    o = document.createElement("div");
    o.id = "ttssh";
    o.className = "netsh";
    o.onclick = (e) => e.target == o && o.remove();
    document.body.appendChild(o);
  }
  o.innerHTML = '<div class="netb ttsshb"><div class="chsh-h"><div><small>Lecture audio</small><b>Voix de lecture</b></div><button class="netx" onclick="$(\'ttssh\').remove()" aria-label="Fermer">✕</button></div>' + h + "</div>";
}

// ---- barre du lecteur ----
function ttsBar() {
  if (!TTS.on) return;
  let b = $("ttsb");
  if (!b) {
    b = document.createElement("div");
    b.id = "ttsb";
    b.className = "ttsb";
    document.body.appendChild(b);
    document.body.classList.add("ttsl");
  }
  const n = TTS.segs.length,
    sg = TTS.segs[TTS.i] || {},
    pct = n ? Math.round((TTS.i / n) * 100) : 0;
  const lbl = sg.pg && sg.k == "p" ? "Page " + sg.pg : sg.k == "h1" || sg.k == "h2" ? "Titre" : sg.k == "tb" || sg.k == "tr" ? "Tableau" : sg.k == "img" ? "Schéma" : sg.k == "ar" ? "À retenir" : "Lecture";
  b.innerHTML =
    '<i class="ttsp" style="width:' +
    pct +
    '%"></i><button class="ttsbt" onclick="ttsJump(-1)" aria-label="Paragraphe précédent"><svg viewBox="0 0 24 24"><path d="M6 5v14M18 6l-9 6 9 6z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button><button class="ttsbt ttspl" onclick="ttsToggle()" aria-label="' +
    (TTS.play ? "Pause" : "Lecture") +
    '">' +
    (TTS.play ? '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>') +
    '</button><button class="ttsbt" onclick="ttsJump(1)" aria-label="Paragraphe suivant"><svg viewBox="0 0 24 24"><path d="M18 5v14M6 6l9 6-9 6z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button><div class="ttsi"><small>' +
    lbl +
    " · " +
    pct +
    "%</small><b>" +
    esc((sg.t || "").slice(0, 80)) +
    '</b></div><button class="ttsr" onclick="ttsSpeed()" aria-label="Vitesse">' +
    String(ttsRate()).replace(".", ",") +
    '×</button><button class="ttsbt ttsv" onclick="ttsVoiceSheet()" aria-label="Choisir la voix"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><button class="ttsbt ttsx" onclick="ttsStop()" aria-label="Arrêter la lecture"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
}

// ---- intégration à la page du livret ----
function ttsMount() {
  const art = document.querySelector("#app .art"),
    rd = art && art.querySelector(".rd"),
    pdf = !rd && art && art.querySelector("#pdfv");
  if (!rd && !pdf) return ttsStop();
  if (TTS.on && TTS.cid != R.id) ttsStop();
  const fsz = art.querySelector(".meta .fsz");
  if (fsz && !fsz.querySelector(".ttsgo")) {
    const bt = document.createElement("button");
    bt.className = "b ttsgo";
    bt.setAttribute("aria-label", "Écouter le livret");
    bt.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg><span>Écouter</span>';
    bt.onclick = () => ttsToggle();
    fsz.insertBefore(bt, fsz.firstChild);
  }
  if (pdf) {
    if (typeof ttsPdfMount == "function") ttsPdfMount();
    return;
  }
  // toucher un paragraphe relance la lecture à cet endroit
  rd.addEventListener("click", (e) => {
    if (!TTS.on || e.target.closest(".glt,a,button,.atl") || String(getSelection())) return;
    const el = e.target.closest("p,li,h3,h4,tr,blockquote,.tw");
    if (!el) return;
    const segs = ttsBuild();
    let i = segs.findIndex((s) => s.el == el || el.contains(s.el) || s.el.contains(el));
    if (i < 0) return;
    // dans un paragraphe : repartir de la phrase touchée
    if (document.caretRangeFromPoint || document.caretPositionFromPoint) {
      try {
        const cp = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : document.caretPositionFromPoint(e.clientX, e.clientY);
        const node = cp.startContainer || cp.offsetNode,
          off = cp.startOffset != null ? cp.startOffset : cp.offset;
        const w = document.createTreeWalker(segs[i].el, NodeFilter.SHOW_TEXT);
        let pos = 0,
          n;
        while ((n = w.nextNode()) && n != node) pos += n.nodeValue.length;
        if (n) {
          pos += off;
          let j = i;
          while (j + 1 < segs.length && segs[j + 1].el == segs[i].el && segs[j + 1].a <= pos) j++;
          i = j;
        }
      } catch (er) {}
    }
    TTS.segs = segs;
    TTS.i = i;
    TTS.play = true;
    speechSynthesis.cancel();
    ttsSpeak();
  });
  if (TTS.on) {
    // re-rendu de la même page (taille du texte…) : on rattache les segments
    TTS.segs = ttsBuild();
    ttsMark(TTS.segs[TTS.i]);
    ttsBar();
  }
}
addEventListener("pagehide", () => window.speechSynthesis && speechSynthesis.cancel());
