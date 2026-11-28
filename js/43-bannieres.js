// ===== Bannières du profil : bannières qui suivent le thème + outil de recadrage =====
const svgU = (s) => "url('data:image/svg+xml," + encodeURIComponent(s).replace(/'/g, "%27") + "')";
// étoile à huit branches (deux carrés croisés) reliée en réseau, filet doré
const BAN_ZEL = svgU(
  '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><defs><g id="s"><rect x="-17" y="-17" width="34" height="34"/><rect x="-17" y="-17" width="34" height="34" transform="rotate(45)"/><circle r="7"/></g></defs><g fill="none" stroke="#f3d48b" stroke-opacity=".26" stroke-width="1.1"><use href="#s" x="48" y="48"/><use href="#s" x="0" y="0"/><use href="#s" x="96" y="0"/><use href="#s" x="0" y="96"/><use href="#s" x="96" y="96"/><path d="M24 24 L72 72 M72 24 L24 72" stroke-opacity=".12"/></g></svg>',
);
const BAN_ZEL_B = svgU(
  '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><defs><g id="s"><rect x="-40" y="-40" width="80" height="80"/><rect x="-40" y="-40" width="80" height="80" transform="rotate(45)"/><rect x="-24" y="-24" width="48" height="48" transform="rotate(22.5)"/><rect x="-24" y="-24" width="48" height="48" transform="rotate(67.5)"/></g></defs><g fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.4"><use href="#s" x="100" y="100"/><use href="#s" x="0" y="0"/><use href="#s" x="200" y="0"/><use href="#s" x="0" y="200"/><use href="#s" x="200" y="200"/></g></svg>',
);
const BAN_ARC = svgU(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="160" viewBox="0 0 120 160"><path d="M0 160V86c0-30 18-52 30-58 12 6 30 28 30 58v74zM60 160V86c0-30 18-52 30-58 12 6 30 28 30 58v74z" fill="#000" fill-opacity=".28"/><path d="M8 160V90c0-24 12-42 22-50 10 8 22 26 22 50v70M68 160V90c0-24 12-42 22-50 10 8 22 26 22 50v70" fill="none" stroke="#f3d48b" stroke-opacity=".35" stroke-width="1.2"/></svg>',
);
const BAN_ECG = svgU(
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120"><path d="M0 70h90l10-14 10 14h20l8 22 14-78 14 92 10-36h40l12-10 12 10h80" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>',
);
const BAN_STARS = svgU(
  '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="120" viewBox="0 0 180 120"><g fill="#fff"><circle cx="12" cy="18" r="1" opacity=".7"/><circle cx="64" cy="40" r=".7" opacity=".5"/><circle cx="120" cy="12" r="1.2" opacity=".8"/><circle cx="160" cy="58" r=".8" opacity=".5"/><circle cx="34" cy="86" r=".9" opacity=".6"/><circle cx="96" cy="100" r=".6" opacity=".4"/><circle cx="142" cy="96" r="1" opacity=".6"/></g></svg>',
);
const PA = "var(--pa)",
  PA2 = "var(--pa2, var(--pa))",
  dk = (c, p) => "color-mix(in srgb, " + c + " " + p + "%, #050814)",
  lt = (c, p) => "color-mix(in srgb, " + c + " " + p + "%, #fff)",
  GOLD = "rgba(243,212,139,";
Object.assign(BANS, {
  t0: ["Thème", BAN_ZEL + " center/96px, linear-gradient(90deg, transparent 8%, " + GOLD + ".75), transparent 92%) bottom/100% 2px no-repeat, radial-gradient(55% 95% at 88% -5%, " + GOLD + ".42), transparent 62%), radial-gradient(60% 100% at 5% 110%, " + dk(PA, 40) + ", transparent 70%), linear-gradient(125deg, " + dk(PA, 70) + " 0%, " + PA + " 48%, " + dk(PA2, 62) + " 100%)"],
  t1: ["Médina", BAN_ZEL_B + " center/200px, radial-gradient(70% 120% at 50% 0%, " + lt(PA, 70) + ", transparent 65%), linear-gradient(180deg, " + PA + ", " + dk(PA, 45) + ")"],
  t2: ["Nuit", BAN_STARS + " 0 0/180px, radial-gradient(60% 120% at 80% 0%, " + PA + ", transparent 65%), radial-gradient(50% 90% at 0% 100%, " + dk(PA2, 60) + ", transparent 70%), linear-gradient(160deg, #070b1d, #111a3a)"],
  t3: ["Aube", "radial-gradient(70% 120% at 20% 120%, #ffb36b, transparent 60%), radial-gradient(60% 100% at 90% 0%, " + lt(PA, 60) + ", transparent 60%), linear-gradient(120deg, " + PA + ", color-mix(in srgb, " + PA + " 50%, #ff7a59))"],
  t4: ["Arcades", BAN_ARC + " bottom left/auto 78% repeat-x, radial-gradient(60% 100% at 50% 0%, " + GOLD + ".3), transparent 60%), linear-gradient(180deg, " + lt(PA, 80) + ", " + PA + " 55%, " + dk(PA, 55) + ")"],
  t5: ["Battement", BAN_ECG + " center/320px 120px repeat-x, radial-gradient(50% 80% at 50% 50%, " + lt(PA, 70) + ", transparent 70%), linear-gradient(120deg, " + dk(PA, 60) + ", " + PA + " 50%, " + dk(PA2, 60) + ")"],
  t6: ["Marbre", "radial-gradient(40% 60% at 25% 30%, rgba(255,255,255,.7), transparent 70%), radial-gradient(50% 70% at 80% 80%, " + lt(PA, 40) + ", transparent 70%), linear-gradient(115deg, " + lt(PA, 22) + ", " + lt(PA, 45) + " 50%, " + lt(PA2, 30) + ")"],
  t7: ["Or", BAN_ZEL + " center/96px, radial-gradient(60% 100% at 85% 0%, #fff3c4, transparent 60%), linear-gradient(120deg, " + dk(PA, 55) + ", #b8862e 55%, #f3d48b)"],
  t8: ["Aurore", "radial-gradient(45% 80% at 15% 20%, " + PA + ", transparent 70%), radial-gradient(45% 80% at 85% 30%, " + PA2 + ", transparent 70%), radial-gradient(50% 80% at 50% 110%, " + GOLD + ".55), transparent 70%), linear-gradient(180deg, " + dk(PA, 50) + ", " + dk(PA, 30) + ")"],
  t9: ["Ardoise", "linear-gradient(90deg, transparent, " + PA + ", transparent) bottom/100% 3px no-repeat, radial-gradient(60% 100% at 100% 0%, " + dk(PA, 70) + ", transparent 70%), linear-gradient(135deg, #1b2130, #2c3446 55%, #3b4458)"],
});
const BAN_THEME = ["t0", "t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8", "t9"];

function banPick2() {
  const cur = S.ban || "t0",
    tile = (k) =>
      '<button class="bant' + (cur === k ? " on" : "") + '" onclick="setBan(\'' + k + '\')" aria-label="' + BANS[k][0] + '"><i style="' + banCss(k) + '"></i><span>' + BANS[k][0] + (cur === k ? icn("check") : "") + "</span></button>";
  return (
    '<div class="banp2"><div class="banp2h"><b>Bannière</b><small>Les bannières suivent la couleur de ton thème.</small><button class="netx" onclick="R.banp=0;render()" aria-label="Fermer">✕</button></div>' +
    '<label class="banup">' + icn("upload") + '<div><b>Importer une photo</b><small>Tu choisis ensuite la zone à garder</small></div><input type="file" accept="image/*" hidden onchange="this.files[0]&&banCrop(this.files[0]);this.value=\'\'"></label>' +
    (S.ban && !BANS[S.ban] ? '<button class="banup" onclick="banCrop(S.ban)">' + icn("edit") + "<div><b>Recadrer ma photo</b><small>Déplacer ou zoomer l’image actuelle</small></div></button>" : "") +
    '<div class="bang">' + BAN_THEME.map(tile).join("") + "</div>" +
    '<details class="banold"><summary>Couleurs fixes</summary><div class="bang">' + Object.keys(BANS).filter((k) => /^g/.test(k)).map(tile).join("") + "</div></details></div>"
  );
}

// ---- outil de recadrage ----
const BC = {};
function banCrop(src) {
  const go = (url) => {
    const i = new Image();
    i.onload = () => {
      Object.assign(BC, { img: i, z: 1, x: 0, y: 0, pts: new Map() });
      banCropUI();
    };
    i.onerror = () => toast("Image illisible");
    i.src = url;
  };
  if (typeof src == "string") return go(src);
  const fr = new FileReader();
  fr.onload = () => go(fr.result);
  fr.readAsDataURL(src);
}
function banCropUI() {
  let o = $("bcr");
  if (o) o.remove();
  o = document.createElement("div");
  o.id = "bcr";
  o.className = "bcr";
  o.innerHTML =
    '<div class="bcrb"><div class="bcrh"><button class="b" onclick="$(\'bcr\').remove()">Annuler</button><b>Recadrer la bannière</b><button class="b p" onclick="banCropOk()">Valider</button></div>' +
    '<div class="bcrs" id="bcrs"><img id="bcri" alt="" draggable="false"><div class="bcrg"><i class="bcrph"></i><i class="bcrav"></i></div></div>' +
    '<p class="bcrt">Fais glisser pour déplacer, pince ou utilise le curseur pour zoomer. Le cadre pointillé montre ce qui reste visible sur téléphone.</p>' +
    '<div class="bcrz"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M8 11h6M20 20l-4.5-4.5"/></svg><input id="bcrz" type="range" min="1" max="4" step="0.01" value="1" aria-label="Zoom" oninput="banZoom(+this.value)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6"/><path d="M8 11h6M11 8v6M20 20l-4.5-4.5"/></svg></div>' +
    '<div class="bcrp"><figure><div class="bcrpd"><canvas id="bcpd" width="394" height="200"></canvas><i></i></div><figcaption>Ordinateur</figcaption></figure><figure><div class="bcrpm"><canvas id="bcpm" width="180" height="200"></canvas><i></i></div><figcaption>Téléphone</figcaption></figure></div></div>';
  document.body.appendChild(o);
  const st = $("bcrs"),
    im = $("bcri");
  im.src = BC.img.src;
  BC.W = st.clientWidth;
  BC.H = st.clientHeight;
  BC.s0 = Math.max(BC.W / BC.img.width, BC.H / BC.img.height);
  BC.x = (BC.W - BC.img.width * BC.s0) / 2;
  BC.y = (BC.H - BC.img.height * BC.s0) / 2;
  banCropPaint();
  st.onpointerdown = (e) => {
    st.setPointerCapture(e.pointerId);
    BC.pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    BC.d0 = null;
  };
  st.onpointermove = (e) => {
    const p = BC.pts.get(e.pointerId);
    if (!p) return;
    const q = { x: e.clientX, y: e.clientY };
    if (BC.pts.size == 1) {
      BC.x += q.x - p.x;
      BC.y += q.y - p.y;
      BC.pts.set(e.pointerId, q);
      banCropPaint();
    } else {
      BC.pts.set(e.pointerId, q);
      const [a, b] = [...BC.pts.values()],
        d = Math.hypot(a.x - b.x, a.y - b.y),
        r = st.getBoundingClientRect();
      if (BC.d0) banZoom((BC.z * d) / BC.d0, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
      BC.d0 = d;
    }
  };
  st.onpointerup = st.onpointercancel = (e) => {
    BC.pts.delete(e.pointerId);
    BC.d0 = null;
  };
  st.onwheel = (e) => {
    e.preventDefault();
    const r = st.getBoundingClientRect();
    banZoom(BC.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08), e.clientX - r.left, e.clientY - r.top);
  };
}
function banZoom(z, cx, cy) {
  z = Math.max(1, Math.min(4, z));
  cx = cx == null ? BC.W / 2 : cx;
  cy = cy == null ? BC.H / 2 : cy;
  const k = z / BC.z;
  BC.x = cx - (cx - BC.x) * k;
  BC.y = cy - (cy - BC.y) * k;
  BC.z = z;
  const sl = $("bcrz");
  if (sl && +sl.value != z) sl.value = z;
  banCropPaint();
}
function banCropPaint() {
  const s = BC.s0 * BC.z,
    w = BC.img.width * s,
    h = BC.img.height * s;
  BC.x = Math.min(0, Math.max(BC.W - w, BC.x));
  BC.y = Math.min(0, Math.max(BC.H - h, BC.y));
  const im = $("bcri");
  if (!im) return;
  im.style.width = w + "px";
  im.style.height = h + "px";
  im.style.transform = "translate(" + BC.x + "px," + BC.y + "px)";
  cancelAnimationFrame(BC.raf);
  BC.raf = requestAnimationFrame(() => {
    // aperçus : la carte du profil affiche la bannière « en couverture », centrée
    const sx = -BC.x / s,
      sy = -BC.y / s,
      sw = BC.W / s,
      sh = BC.H / s;
    for (const [id, ar] of [["bcpd", 788 / 401], ["bcpm", 358 / 401]]) {
      const cv = $(id);
      if (!cv) continue;
      const c = cv.getContext("2d"),
        vw = Math.min(sw, sh * ar),
        vh = vw / ar;
      c.drawImage(BC.img, sx + (sw - vw) / 2, sy + (sh - vh) / 2, vw, vh, 0, 0, cv.width, cv.height);
      const g = c.createLinearGradient(0, 0, 0, cv.height);
      g.addColorStop(0.35, "rgba(0,0,0,0.05)");
      g.addColorStop(1, "rgba(10,10,16,0.75)");
      c.fillStyle = g;
      c.fillRect(0, 0, cv.width, cv.height);
    }
  });
}
function banCropOk() {
  const s = BC.s0 * BC.z,
    sx = -BC.x / s,
    sy = -BC.y / s,
    sw = BC.W / s,
    sh = BC.H / s,
    W = Math.round(Math.min(1400, Math.max(900, sw))),
    cv = document.createElement("canvas");
  cv.width = W;
  cv.height = Math.round(W / 2);
  const c = cv.getContext("2d");
  c.imageSmoothingQuality = "high";
  c.drawImage(BC.img, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  let q = 0.85,
    u = cv.toDataURL("image/jpeg", q);
  while (u.length > 400000 && q > 0.35) u = cv.toDataURL("image/jpeg", (q -= 0.08));
  if (u.length > 400000) {
    cv.width = 1000;
    cv.height = 500;
    cv.getContext("2d").drawImage(BC.img, sx, sy, sw, sh, 0, 0, 1000, 500);
    u = cv.toDataURL("image/jpeg", 0.7);
  }
  S.ban = u;
  S.imgT = Date.now();
  R.banp = 0;
  save();
  $("bcr").remove();
  render();
  toast("Bannière enregistrée");
}
