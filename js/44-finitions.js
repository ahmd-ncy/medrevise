// ===== Finitions esthétiques =====
// teinte du fond selon l'heure, zellige qui s'illumine au toucher, écran de lancement ECG,
// récompenses (journée bouclée, badge, niveau), couleur de flamme, icônes d'onglets animées,
// couvertures d'UE, icône de l'app, titres en police d'affichage.
const FX = { day: 0, bt: 0 };
const fxCalm = () => S.anim === 0 || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

// ---- teinte selon le moment de la journée (calque fixe, jamais repeint) ----
function fxTod() {
  const h = new Date().getHours(),
    t = h >= 5 && h < 10 ? "matin" : h >= 10 && h < 17 ? "jour" : h >= 17 && h < 21 ? "soir" : "nuit";
  document.documentElement.dataset.tod = S.tod === 0 ? "off" : t;
  if (!$("todl")) {
    const d = document.createElement("div");
    d.id = "todl";
    d.setAttribute("aria-hidden", "true");
    document.body.prepend(d);
  }
}
setInterval(fxTod, 6e5);

// ---- le zellige s'illumine autour du doigt ----
function fxGlowInit() {
  if ($("zglow")) return;
  const g = document.createElement("div");
  g.id = "zglow";
  g.setAttribute("aria-hidden", "true");
  document.body.prepend(g);
  addEventListener(
    "pointerdown",
    (e) => {
      if (fxCalm() || S.zel === 0 || S.zglow === 0 || e.target.closest("input,textarea,.bcrs,canvas,#atv,.atv")) return;
      g.style.setProperty("--gx", e.clientX + "px");
      g.style.setProperty("--gy", e.clientY + "px");
      g.classList.remove("on");
      void g.offsetWidth;
      g.classList.add("on");
    },
    { passive: true },
  );
}

// ---- écran de lancement : tracé d'ECG (une fois par session) ----
function fxSplash() {
  try {
    if (fxCalm() || sessionStorage.mrsp) return;
    sessionStorage.mrsp = 1;
  } catch (e) {
    return;
  }
  const d = document.createElement("div");
  d.className = "fxsp";
  d.setAttribute("aria-hidden", "true");
  d.innerHTML =
    '<div><svg viewBox="0 0 300 80"><path class="fxspl" d="M0 46h70l10-12 10 12h16l8 20 14-62 14 78 10-36h30l12-9 12 9h84"/><circle class="fxspd" r="4" cx="300" cy="46"/></svg><b>MedRevise</b></div>';
  document.body.appendChild(d);
  setTimeout(() => d.classList.add("out"), 1150);
  setTimeout(() => d.remove(), 1600);
}

// ---- récompenses ----
function fxOverlay(cls, html, ms) {
  const o = document.createElement("div");
  o.className = "fxov " + cls;
  o.innerHTML = '<div class="fxovb">' + html + "</div>";
  o.onclick = (e) => {
    if (e.target.closest("button")) return;
    o.classList.add("out");
    setTimeout(() => o.remove(), 260);
  };
  document.body.appendChild(o);
  if (ms)
    setTimeout(() => {
      if (o.isConnected && !o.matches(":hover")) {
        o.classList.add("out");
        setTimeout(() => o.remove(), 260);
      }
    }, ms);
  return o;
}
const FX_FLAME =
  '<svg viewBox="0 0 64 80" class="fxfl"><defs><linearGradient id="fxg1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--fl1)"/><stop offset="1" stop-color="var(--fl2)"/></linearGradient></defs><path class="fxfo" d="M32 4c4 14 18 22 18 42a18 18 0 0 1-36 0c0-10 5-16 9-22 1 6 4 9 7 10-2-12 0-22 2-30z" fill="url(#fxg1)"/><path class="fxfi" d="M32 40c3 6 9 9 9 17a9 9 0 0 1-18 0c0-5 3-8 5-11 1 3 2 4 4 5-1-4-1-8 0-11z" fill="#fff8e1" opacity=".9"/></svg>';
function fxDay() {
  // le soir, l'écran « Bonne nuit » montre déjà la flamme : pas de seconde fenêtre
  if ((typeof MIX != "undefined" && MIX) || $("soir")) return;
  const n = flame();
  fxOverlay(
    "fxday",
    '<div class="fxflw">' + FX_FLAME + '<i></i><i></i><i></i></div><small>Journée bouclée</small><b class="fxbig">' + n + " jour" + (n > 1 ? "s" : "") + "</b><p>d’affilée. Tes objectifs du jour sont remplis, ta flamme est sauvée.</p>",
    3600,
  );
}
function fxBadge(b) {
  if ((typeof MIX != "undefined" && MIX) || $("soir") || R.run || R.done) {
    // pendant une séance : la médaille attend la fin
    (FX.bq = FX.bq || []).unshift(b);
    return;
  }
  fxOverlay("fxbdg", '<div class="fxbdm">' + bdgMedal(b.c, "fx") + '<i class="fxshine"></i></div><small>Badge débloqué</small><b class="fxbig">' + esc(b.n) + "</b><p>" + esc(b.d) + "</p>", 4200);
}
function fxLevel(v) {
  // pendant une séance ou sur un bilan, pas de fenêtre qui interrompt : une simple notification
  if (R.run || R.done || MIX || $("soir")) return toast("Niveau " + v.L + " atteint · " + esc(v.rank));
  fxOverlay(
    "fxlvl",
    '<div class="fxlvc"><small>Niveau supérieur</small><b>' + v.L + "</b><em>" + esc(v.rank) + '</em></div><p>' + (S.name ? "Bravo " + esc(S.name) + ", tu" : "Bravo, tu") + " passes au niveau " + v.L + '.</p><div class="r" style="justify-content:center"><button class="b p" onclick="fxShareLvl()">' + icn("upload") + ' Partager</button><button class="b" onclick="this.closest(\'.fxov\').remove()">Continuer</button></div>',
  );
}
// carte de niveau en image (1080 × 1350) à partager
function fxShareLvl() {
  const v = prLevel(),
    cv = document.createElement("canvas"),
    W = 1080,
    H = 1350;
  cv.width = W;
  cv.height = H;
  const c = cv.getContext("2d"),
    cs = getComputedStyle(document.documentElement),
    pa = cs.getPropertyValue("--pa").trim() || "#0a84ff";
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#070b1d");
  g.addColorStop(0.55, pa);
  g.addColorStop(1, "#070b1d");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = "rgba(243,212,139,.22)";
  c.lineWidth = 2;
  for (let x = 0; x <= W; x += 180)
    for (let y = 0; y <= H; y += 180)
      for (const r of [0, Math.PI / 4]) {
        c.save();
        c.translate(x, y);
        c.rotate(r);
        c.strokeRect(-50, -50, 100, 100);
        c.restore();
      }
  c.textAlign = "center";
  c.fillStyle = "#f3d48b";
  c.font = "700 46px -apple-system, system-ui, sans-serif";
  c.fillText("NIVEAU SUPÉRIEUR", W / 2, 360);
  c.fillStyle = "#fff";
  c.font = "800 360px ui-serif, Georgia, serif";
  c.fillText(String(v.L), W / 2, 740);
  c.font = "700 84px -apple-system, system-ui, sans-serif";
  c.fillText(v.rank, W / 2, 870);
  c.font = "500 44px -apple-system, system-ui, sans-serif";
  c.fillStyle = "rgba(255,255,255,.8)";
  c.fillText((S.name ? S.name + " · " : "") + v.xp.toLocaleString("fr-FR") + " points · " + flame() + " j de flamme", W / 2, 960);
  c.fillStyle = "#fff";
  c.font = "800 56px -apple-system, system-ui, sans-serif";
  c.fillText("MedRevise", W / 2, 1220);
  cv.toBlob(async (b) => {
    const f = new File([b], "medrevise-niveau-" + v.L + ".png", { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], text: "Niveau " + v.L + " sur MedRevise !" });
    } catch (e) {
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }, "image/png");
}
// surveille les nouveaux badges et niveaux (hors session de révision)
function fxCheck() {
  if (R.run || Date.now() - FX.bt < 4000) return;
  FX.bt = Date.now();
  if (FX.day) {
    FX.day = 0;
    if (!fxCalm()) return setTimeout(fxDay, 300);
  }
  try {
    if (FX.bq && FX.bq.length && !R.done && !$("soir") && !document.querySelector(".fxov")) return setTimeout(() => fxBadge(FX.bq.shift()), 400);
    if (typeof bdgEarned == "function") {
      const got = bdgEarned(),
        ids = got.map((b) => b.id),
        seen = S.bdg,
        // première fois ou ancien format (noms affichés) : tout ce qui est déjà atteint est marqué vu, sans célébration
        fresh = S.bdgv !== 2 || !Array.isArray(seen);
      if (S.bdgv !== 2 || JSON.stringify(ids) != JSON.stringify(seen)) {
        S.bdgd = S.bdgd || {};
        ids.forEach((id) => {
          if (!(id in S.bdgd)) S.bdgd[id] = fresh ? "" : day();
        });
        // plusieurs paliers d'une même famille d'un coup : seul le plus haut est célébré
        const nw0 = fresh ? [] : got.filter((b) => !seen.includes(b.id)),
          nw = nw0.filter((b) => !nw0.some((o) => o.c.id == b.c.id && o.c.t > b.c.t));
        S.bdg = ids;
        S.bdgv = 2;
        save();
        if (nw.length) {
          FX.bq = nw.slice(1);
          return setTimeout(() => fxBadge(nw[0]), 400);
        }
      }
    }
    if (typeof prLevel == "function") {
      const v = prLevel();
      if (S.lvlv && v.L > S.lvlv) setTimeout(() => fxLevel(v), 400);
      if (S.lvlv != v.L) {
        S.lvlv = v.L;
        save();
      }
    }
  } catch (e) {}
}
if (typeof bump == "function") {
  const _bump = bump;
  bump = function (k, v) {
    const had = S.days.includes(day());
    _bump(k, v);
    if (!had && S.days.includes(day())) FX.day = 1;
  };
}

// ---- couleur de la flamme selon la série ----
function fxFlameCol() {
  const n = flame();
  document.documentElement.dataset.fl = n >= 100 ? "v" : n >= 30 ? "b" : "o";
}

// ---- icônes d'onglets animées au toucher ----
addEventListener("click", (e) => {
  const b = e.target.closest(".tabs button");
  if (!b || fxCalm()) return;
  const t = b.dataset.t;
  setTimeout(() => {
    const nb = document.querySelector('.tabs button[data-t="' + t + '"]');
    if (!nb) return;
    nb.classList.add("fxtap");
    setTimeout(() => nb.classList.remove("fxtap"), 600);
  }, 0);
});

// ---- couvertures des UE ----
const UE_COV = ["", "t0", "t1", "t4", "t5", "t8", "t7", "t2"];
function fxUeCovers() {
  document.querySelectorAll("details.ue[data-mid]").forEach((d) => {
    const m = M(d.dataset.mid),
      k = (S.uecov || {})[m.id],
      sm = d.querySelector(".uh");
    if (!sm) return;
    if (!sm.querySelector(".uecv")) {
      const b = document.createElement("button");
      b.className = "uecv";
      b.setAttribute("aria-label", "Changer la couverture de l’UE");
      b.innerHTML = icn("image");
      b.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        fxUeSheet(m.id);
      };
      sm.appendChild(b);
    }
    if (k && BANS[k]) {
      sm.style.setProperty("--pa", m.couleur);
      sm.style.setProperty("--pa2", "color-mix(in srgb, " + m.couleur + " 70%, #000)");
      sm.style.setProperty("background", BANS[k][1], "important");
      sm.classList.add("uecov");
    }
  });
}
function fxUeSheet(mid) {
  const m = M(mid),
    cur = (S.uecov || {})[mid] || "";
  let o = $("uesh");
  if (!o) {
    o = document.createElement("div");
    o.id = "uesh";
    o.className = "netsh";
    o.onclick = (e) => e.target == o && o.remove();
    document.body.appendChild(o);
  }
  o.innerHTML =
    '<div class="netb"><div class="chsh-h">' + ICOA(m) + "<div><small>Couverture</small><b>" + esc(m.nom) + '</b></div><button class="netx" onclick="$(\'uesh\').remove()" aria-label="Fermer">✕</button></div><div class="uecg">' +
    UE_COV.map(
      (k) =>
        '<button class="' + (cur == k ? "on" : "") + '" onclick="S.uecov=Object.assign(S.uecov||{},{\'' + mid + "':'" + k + "'});if(!'" + k + "')delete S.uecov['" + mid + "'];save();$('uesh').remove();render()\"><i style=\"--pa:" + m.couleur + ";--pa2:color-mix(in srgb," + m.couleur + " 70%,#000);" + (k ? "background:" + BANS[k][1].replace(/"/g, "&quot;") : "background:" + m.couleur) + '"></i><span>' + (k ? BANS[k][0] : "Uni") + "</span></button>",
    ).join("") +
    "</div></div>";
}

// ---- icône de l'app ----
const APP_IC = [["bleu", "Bleu"], ["nuit", "Nuit dorée"], ["andalou", "Andalou"], ["or", "Or"], ["vert", "Vert"], ["violet", "Violet"], ["rose", "Rose"]];
function fxAppIcon() {
  const alt = S.appic && S.appic != "bleu",
    k = alt ? "icons/app-" + S.appic + "-180.png" : "icons/apple-touch-icon.png",
    fav = alt ? k : "icons/favicon.png";
  document.querySelectorAll('link[rel="apple-touch-icon"]').forEach((l) => l.getAttribute("href") != k && l.setAttribute("href", k));
  // onglet du navigateur (PC) et logo de l'en-tête
  document.querySelectorAll('link[rel~="icon"]').forEach((l) => l.getAttribute("href") != fav && l.setAttribute("href", fav));
  const lm = document.querySelector("header .logo .lm");
  if (lm) {
    // l'icône choisie est posée en fond du carré du logo (pas d'image dedans : rien ne peut la décaler)
    if (alt) {
      if (lm.dataset.ic != k) {
        lm.innerHTML = "";
        lm.dataset.ic = k;
      }
      lm.style.setProperty("background", "url('" + k + "') center / cover no-repeat", "important");
      lm.classList.add("lmc");
    } else if (lm.dataset.ic) {
      delete lm.dataset.ic;
      lm.style.removeProperty("background");
      lm.classList.remove("lmc");
      lm.innerHTML = typeof LOGO == "string" ? LOGO : "";
    }
  }
}
function fxAppIconPick() {
  return (
    '<h3 class="libh">Icône de l’app</h3><div class="apic">' +
    APP_IC.map((x) => '<button class="' + ((S.appic || "bleu") == x[0] ? "on" : "") + '" onclick="apSet(\'appic\',\'' + x[0] + '\')"><img src="icons/app-' + x[0] + '-180.png" alt="" loading="lazy"><span>' + x[1] + "</span></button>").join("") +
    '</div><p class="m apicn">Le logo de l’app et l’icône de l’onglet changent tout de suite. Pour l’icône de l’app installée : sur iPhone, supprime MedRevise de l’écran d’accueil puis rajoute-la depuis Safari (Partager → Sur l’écran d’accueil) ; sur PC, désinstalle l’app (menu ⋮ de la fenêtre MedRevise → Désinstaller) puis réinstalle-la depuis Chrome. Tes données ne sont pas perdues : c’est une limite des systèmes, qui ne laissent pas une app web changer son icône toute seule.</p>'
  );
}

// ---- après chaque affichage ----
if (typeof render == "function") {
  const _rnd = render;
  render = function () {
    const r = _rnd.apply(this, arguments);
    try {
      if (!FX.sp) {
        FX.sp = 1;
        fxSplash();
      }
      fxTod();
      fxGlowInit();
      fxFlameCol();
      fxAppIcon();
      document.documentElement.classList.toggle("dfont", S.dfont !== 0);
      if (tab === "cours" && !R.id) fxUeCovers();
      fxCheck();
    } catch (e) {}
    return r;
  };
}
