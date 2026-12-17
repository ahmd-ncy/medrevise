// ===== Interface : transitions qui s'enchaînent, grands titres, bulle d'onglet, couverture élastique, tirer pour synchroniser =====
const UI = { from: null, tab: null, lastBx: null };
const uiCalm = () => S.anim === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---- la tuile touchée s'agrandit pour devenir la page suivante ----
const UI_TILES = ".hx, .hwm, .stl, .atgc, .libtd button, .chso, .pgxi, .wkcard, .bant, details.ue > .uh, .glc, .srit, .srbest, .hwr";
addEventListener(
  "pointerdown",
  (e) => {
    const t = e.target.closest && e.target.closest(UI_TILES);
    if (!t || uiCalm()) return (UI.from = null);
    const cs = getComputedStyle(t);
    let bg = cs.backgroundImage != "none" ? cs.backgroundImage : cs.backgroundColor;
    if (!bg || bg == "rgba(0, 0, 0, 0)") bg = getComputedStyle(document.documentElement).getPropertyValue("--card");
    UI.from = { r: t.getBoundingClientRect(), bg, rad: cs.borderRadius, t: Date.now(), key: tab + "|" + JSON.stringify(R).length };
  },
  { passive: true, capture: true },
);
function uiMorph() {
  const f = UI.from;
  UI.from = null;
  if (!f || Date.now() - f.t > 900) return;
  const o = document.createElement("div");
  o.className = "uimorph";
  Object.assign(o.style, { left: f.r.left + "px", top: f.r.top + "px", width: f.r.width + "px", height: f.r.height + "px", background: f.bg, borderRadius: f.rad });
  document.body.appendChild(o);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      Object.assign(o.style, { left: "0px", top: "0px", width: innerWidth + "px", height: innerHeight + "px", borderRadius: "0px", opacity: "0" });
    }),
  );
  setTimeout(() => o.remove(), 520);
  const a = $("app");
  if (a) {
    a.classList.remove("uiin");
    void a.offsetWidth;
    a.classList.add("uiin");
  }
}

// ---- grand titre façon iOS : il rétrécit, puis se glisse dans l'en-tête ----
function uiTitle() {
  const h1 = document.querySelector("#app h1"),
    hd = document.querySelector("header:not(.atop)");
  UI.h1 = h1;
  if (!hd) return;
  let mt = hd.querySelector(".uimt");
  if (!mt) {
    mt = document.createElement("span");
    mt.className = "uimt";
    const logo = hd.querySelector(".logo > span:last-child");
    if (logo) logo.appendChild(mt);
  }
  mt.textContent = h1 ? h1.textContent.trim().slice(0, 40) : "";
  uiScroll();
}
function uiScroll() {
  const h1 = UI.h1,
    hd = document.querySelector("header:not(.atop)");
  if (!hd) return;
  hd.classList.toggle("hsc", scrollY > 6);
  // reflet du verre qui glisse doucement avec le défilement
  hd.style.setProperty("--gsy", (scrollY * 0.15).toFixed(1) + "px");
  if (!h1 || !h1.isConnected) return hd.classList.remove("uihdt");
  const hb = hd.getBoundingClientRect().bottom,
    r = h1.getBoundingClientRect();
  if (!uiCalm()) {
    const k = Math.max(0, Math.min(1, (hb + 60 - r.top) / 90));
    h1.style.transformOrigin = "left center";
    h1.style.transform = k > 0 ? "scale(" + (1 - k * 0.12).toFixed(3) + ")" : "";
    h1.style.opacity = k > 0 ? String(1 - k * 0.5) : "";
  }
  const on = r.bottom < hb + 4;
  if (on) {
    // le titre ne doit jamais passer sous les boutons de l'en-tête
    const mt = hd.querySelector(".uimt"),
      act = hd.querySelector(".hact"),
      tabs = innerWidth > 760 ? hd.querySelector(".tabs") : null;
    if (mt && act) {
      const lefts = [...act.children].map((c) => c.getBoundingClientRect()).filter((b) => b.width > 0).map((b) => b.left),
        lim = Math.min(lefts.length ? Math.min(...lefts) : innerWidth, tabs ? tabs.getBoundingClientRect().left : 1e9);
      mt.style.maxWidth = Math.max(60, lim - mt.getBoundingClientRect().left - 12) + "px";
    }
  }
  hd.classList.remove("uihdt"); // le logo « MedRevise » reste toujours affiché
}
addEventListener("scroll", () => requestAnimationFrame(() => (uiScroll(), uiCover())), { passive: true });

// ---- bulle de l'onglet actif qui glisse (téléphone) ----
function uiBubble() {
  const tb = document.querySelector("header .tabs") || document.querySelector(".tabs");
  if (!tb || innerWidth > 760) return;
  const on = tb.querySelector("button.on");
  if (!on) return;
  let b = tb.querySelector(".tbub");
  if (!b) {
    b = document.createElement("i");
    b.className = "tbub";
    b.setAttribute("aria-hidden", "true");
    tb.prepend(b);
  }
  const tr = tb.getBoundingClientRect(),
    r = on.getBoundingClientRect(),
    x = r.left - tr.left,
    w = r.width;
  if (UI.lastBx && !uiCalm()) {
    b.style.transition = "none";
    b.style.transform = "translateX(" + UI.lastBx.x + "px)";
    b.style.width = UI.lastBx.w + "px";
    void b.offsetWidth;
    b.style.transition = "";
  }
  b.style.transform = "translateX(" + x + "px)";
  b.style.width = w + "px";
  if (UI.lastBx && UI.lastBx.x != x && !uiCalm()) {
    b.classList.remove("go");
    void b.offsetWidth;
    b.classList.add("go");
  }
  UI.lastBx = { x, w };
  tb.classList.add("tbb");
}

// ---- couverture du profil élastique et en parallaxe ----
function uiCover() {
  if (tab != "prof") return;
  const bg = document.querySelector(".pcov > .pcbg");
  if (!bg || uiCalm()) return;
  const y = scrollY;
  bg.style.transform = y < 0 ? "scale(" + (1.02 + -y / 260).toFixed(3) + ")" : "translateY(" + (y * 0.35).toFixed(1) + "px) scale(1.02)";
}
// tirage vers le bas (iPhone) : la bannière s'agrandit pendant qu'on tire
let uiPull = null;
addEventListener(
  "touchstart",
  (e) => {
    if (scrollY > 0 || e.touches.length != 1 || $("md") || document.querySelector(".fxov,.wkov,.srov,.bcr")) return (uiPull = null);
    uiPull = { y0: e.touches[0].clientY, x0: e.touches[0].clientX, d: 0, ok: 0 };
  },
  { passive: true },
);
// Un vrai « tirer pour synchroniser » : la page reste tout en haut pendant tout le geste,
// le doigt part vers le bas dès le début et le geste est franchement vertical.
// Un défilement ordinaire (même qui revient en haut) ne déclenche jamais de synchronisation.
addEventListener(
  "touchmove",
  (e) => {
    if (!uiPull) return;
    const t = e.touches[0],
      dy = t.clientY - uiPull.y0,
      dx = Math.abs(t.clientX - uiPull.x0);
    if (scrollY > 0 || (!uiPull.ok && (dy < -4 || dx > 24))) {
      if (uiPull.d) ptrCancel();
      uiPull = null;
      return;
    }
    if (dy > 12) uiPull.ok = 1;
    const d = uiPull.ok ? Math.max(0, dy - 12) : 0;
    uiPull.d = d;
    if (tab == "prof") {
      const bg = document.querySelector(".pcov > .pcbg");
      if (bg) bg.style.transform = "scale(" + (1.02 + Math.min(0.35, d / 500)).toFixed(3) + ")";
    }
    if (uiStandalone()) ptrShow(d);
  },
  { passive: true },
);
addEventListener("touchend", () => {
  if (!uiPull) return;
  const d = uiPull.d;
  uiPull = null;
  const bg = document.querySelector(".pcov > .pcbg");
  if (bg) {
    bg.style.transition = "transform .4s cubic-bezier(.2,1.3,.4,1)";
    bg.style.transform = "scale(1.02)";
    setTimeout(() => (bg.style.transition = ""), 420);
  }
  if (uiStandalone()) ptrEnd(d);
});

// ---- tirer pour synchroniser (app installée) ----
const uiStandalone = () => navigator.standalone || matchMedia("(display-mode: standalone)").matches;
function ptrEl() {
  let p = $("ptr");
  if (!p) {
    p = document.createElement("div");
    p.id = "ptr";
    p.innerHTML = '<svg viewBox="0 0 60 24"><path d="M0 12h14l4-6 4 12 5-18 5 20 4-8h24" /></svg><span>Tirer pour synchroniser</span>';
    document.body.appendChild(p);
  }
  return p;
}
const PTR_D = 120; // distance à tirer, en pixels, avant de pouvoir lâcher pour synchroniser
function ptrCancel() {
  const p = $("ptr");
  if (p && !p.classList.contains("busy")) p.remove();
}
function ptrShow(d) {
  if (!SY || !SY.user) return;
  if (d < 24) return ptrCancel();
  const p = ptrEl(),
    k = Math.min(1, d / PTR_D);
  p.style.opacity = k;
  p.style.transform = "translate(-50%," + Math.min(70, d * 0.5) + "px)";
  p.classList.toggle("ready", k >= 1);
  p.querySelector("span").textContent = k >= 1 ? "Relâche pour synchroniser" : "Tirer pour synchroniser";
}
async function ptrEnd(d) {
  const p = $("ptr");
  if (!p) return;
  if (d >= PTR_D && scrollY <= 0 && SY && SY.user && typeof syncNow == "function") {
    p.classList.add("busy");
    p.querySelector("span").textContent = "Synchronisation…";
    try {
      await syncNow();
      p.querySelector("span").textContent = "À jour";
    } catch (e) {
      p.querySelector("span").textContent = "Pas de connexion";
    }
    setTimeout(() => p.remove(), 900);
  } else p.remove();
}

if (typeof render == "function") {
  const _rui = render;
  render = function () {
    const r = _rui.apply(this, arguments);
    try {
      const key = tab + "|" + (R.id || "") + "|" + (R.run ? 1 : 0) + "|" + (R.ps || "");
      if (UI.tab !== null && UI.tab !== key) {
        uiMorph();
        // nouvelle page ou nouvelle section (Apparence, Réglages…) : on repart du haut
        if (!R.run) scrollTo(0, 0);
      }
      else UI.from = null;
      UI.tab = key;
      uiTitle();
      uiBubble();
      uiCover();
    } catch (e) {}
    return r;
  };
}
