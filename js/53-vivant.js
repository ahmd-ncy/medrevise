// ===== Plus vivant : cartes qui s'inclinent, reflet qui suit la souris, notifications en pilule, sons discrets =====
if (typeof IC == "object" && !IC.bell) IC.bell = '<path class="df" d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>';
const VV = { fine: matchMedia("(hover: hover) and (pointer: fine)").matches };
const vvCalm = () => S.anim === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- piles de cartes des bannières qui s'inclinent ----
const VV_TILT = ".fdk, .pbn, .enb, .qex, .lib, .ath, .pcd, .pch";
addEventListener(
  "pointermove",
  (e) => {
    if (vvCalm() || e.pointerType == "touch") return;
    const ban = e.target.closest && e.target.closest(VV_TILT);
    if (VV.ban && VV.ban !== ban) vvReset(VV.ban);
    VV.ban = ban;
    if (!ban) return;
    const r = ban.getBoundingClientRect(),
      x = (e.clientX - r.left) / r.width - 0.5,
      y = (e.clientY - r.top) / r.height - 0.5;
    ban.style.setProperty("--vx", x.toFixed(3));
    ban.style.setProperty("--vy", y.toFixed(3));
    ban.classList.add("vvt");
  },
  { passive: true },
);
function vvReset(el) {
  el.classList.remove("vvt");
  el.style.removeProperty("--vx");
  el.style.removeProperty("--vy");
}
// sur téléphone : la pile se penche un instant sous le doigt
addEventListener(
  "pointerdown",
  (e) => {
    if (vvCalm() || e.pointerType != "touch") return;
    const st = e.target.closest && e.target.closest(".fdks, .pbns, .hwfl");
    if (!st) return;
    st.classList.remove("vvpress");
    void st.offsetWidth;
    st.classList.add("vvpress");
  },
  { passive: true },
);

// ---- reflet de lumière qui suit la souris sur les cartes et tuiles (ordinateur) ----
const VV_LIGHT = ".hx, .hwm, .stl, .atgc, .prc, .pgx, .libtd button, .chso, .obs, .bant, .apnv, .r.spadd .b, .qzo, .glc, .srit, .xrw, .cxs > div, details.ue > .uh";
let vvRaf = 0,
  vvEv = null,
  vvCur = null;
addEventListener(
  "pointermove",
  (e) => {
    if (!VV.fine || vvCalm() || S.vlight === 0) return;
    vvEv = e;
    if (!vvRaf)
      vvRaf = requestAnimationFrame(() => {
        vvRaf = 0;
        const el = vvEv.target.closest && vvEv.target.closest(VV_LIGHT);
        if (vvCur && vvCur !== el) vvCur.classList.remove("vvl");
        vvCur = el;
        if (!el) return;
        let g = el.querySelector(":scope > .vvg");
        if (!g) {
          if (getComputedStyle(el).position == "static") el.style.position = "relative";
          g = document.createElement("i");
          g.className = "vvg";
          g.setAttribute("aria-hidden", "true");
          el.appendChild(g);
        }
        const r = el.getBoundingClientRect();
        g.style.setProperty("--mx", vvEv.clientX - r.left + "px");
        g.style.setProperty("--my", vvEv.clientY - r.top + "px");
        el.classList.add("vvl");
      });
  },
  { passive: true },
);

// ---- notifications en pilule (façon Dynamic Island) ----
if (typeof toast == "function") {
  const _toast = toast;
  toast = function (msg, keep) {
    _toast(msg, keep);
    const t = $("toast");
    if (!t) return;
    t.classList.add("pill");
    if (!/^\s*<span class="tpi/.test(t.innerHTML)) {
      const ok = /✔|✓|enregistr|ajout|termin|bravo|remis|disponible/i.test(t.textContent),
        warn = /impossible|erreur|introuvable|pas de connexion|échec/i.test(t.textContent);
      t.innerHTML = '<span class="tpi ' + (warn ? "w" : ok ? "o" : "") + '"></span><span class="tpt">' + t.innerHTML + "</span>";
    }
    t.classList.remove("pop");
    void t.offsetWidth;
    t.classList.add("pop");
  };
}

// ---- sons discrets (synthétisés, aucun fichier) ----
let SND = null;
function sndCtx() {
  if (SND) return SND;
  try {
    SND = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) {}
  return SND;
}
addEventListener("pointerdown", () => SND && SND.state == "suspended" && SND.resume(), { passive: true });
function sndTone(c, f, t0, d, v, type) {
  const o = c.createOscillator(),
    g = c.createGain();
  o.type = type || "sine";
  o.frequency.setValueAtTime(f, c.currentTime + t0);
  g.gain.setValueAtTime(0, c.currentTime + t0);
  g.gain.linearRampToValueAtTime(v, c.currentTime + t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + d);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + t0);
  o.stop(c.currentTime + t0 + d + 0.05);
}
function sndPlay(k) {
  if (S.snd === 0) return;
  const c = sndCtx();
  if (!c) return;
  if (c.state == "suspended") c.resume();
  const V = 0.05;
  if (k == "ok") {
    sndTone(c, 880, 0, 0.35, V);
    sndTone(c, 1318.5, 0.09, 0.45, V * 0.8);
  } else if (k == "part") {
    sndTone(c, 660, 0, 0.3, V);
    sndTone(c, 784, 0.1, 0.35, V * 0.7);
  } else if (k == "ko") {
    sndTone(c, 220, 0, 0.28, V * 1.1, "triangle");
    sndTone(c, 185, 0.08, 0.3, V * 0.8, "triangle");
  } else if (k == "flip") {
    // petit froissement de papier : bruit filtré très court
    const n = c.createBuffer(1, c.sampleRate * 0.12, c.sampleRate),
      d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
    const s = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    s.buffer = n;
    f.type = "bandpass";
    f.frequency.value = 2400;
    f.Q.value = 0.8;
    g.gain.value = 0.18;
    s.connect(f).connect(g).connect(c.destination);
    s.start();
  } else if (k == "day") {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => sndTone(c, f, i * 0.11, 0.6, V * 0.9));
  } else if (k == "tap") sndTone(c, 1200, 0, 0.06, V * 0.4);
}
// branchements
if (typeof chk == "function") {
  const _chk = chk;
  chk = function () {
    const was = R.v,
      i = R.i;
    const r = _chk.apply(this, arguments);
    if (!was && (R.v || R.i != i)) sndPlay(R.g === null ? "tap" : R.g ? "ok" : R.pt > 0 ? "part" : "ko");
    return r;
  };
}
if (typeof rate == "function") {
  const _rate = rate;
  rate = function (g) {
    sndPlay(g >= 3 ? "ok" : g == 2 ? "part" : "flip");
    return _rate.apply(this, arguments);
  };
}
addEventListener(
  "click",
  (e) => {
    if (tab == "cards" && R.run && e.target.closest && e.target.closest(".flip, .fshow")) sndPlay("flip");
  },
  true,
);
if (typeof fxDay == "function") {
  const _fd = fxDay;
  fxDay = function () {
    sndPlay("day");
    return _fd.apply(this, arguments);
  };
}
if (typeof fxBadge == "function") {
  const _fb = fxBadge;
  fxBadge = function (b) {
    sndPlay("day");
    return _fb.apply(this, arguments);
  };
}
