// ===== Zellige qui se dore avec les objectifs du jour · frise de session · chrono en anneau =====
function goldTick() {
  let k = 0;
  try {
    const d = typeof dd == "function" ? dd() : null;
    if (d && d.o && d.o.length) k = d.o.reduce((a, [t, n]) => a + Math.min(1, (OBJ[t].v(d) || 0) / Math.max(1, n)), 0) / d.o.length;
    if (S.days && S.days.includes(day())) k = 1;
  } catch (e) {}
  const h = document.documentElement;
  if (S.zgold === 0) return h.style.removeProperty("--gk");
  const v = Math.round(k * 100);
  if (h.style.getPropertyValue("--gk") != String(v)) h.style.setProperty("--gk", v);
}
// frise : la barre de progression de la session se remplit tuile par tuile
function sbFrieze() {
  if (!R.run || !R.q) return;
  const pg = document.querySelector("#app .sb .pg");
  if (!pg) return;
  const n = R.q.length,
    T = Math.min(n, 40),
    per = n / T,
    done = R.i + (R.v || R.seen ? 1 : 0);
  let h = "";
  for (let t = 0; t < T; t++) {
    const a = t * per,
      b = (t + 1) * per,
      f = Math.max(0, Math.min(1, (done - a) / (b - a)));
    h += '<i class="' + (f >= 1 ? "on" : f > 0 ? "half" : R.i >= a && R.i < b ? "cur" : "") + '"' + (f > 0 && f < 1 ? ' style="--f:' + f.toFixed(2) + '"' : "") + "></i>";
  }
  pg.classList.add("pgz");
  pg.innerHTML = h;
  // chrono en anneau (une boucle complète = 25 min)
  if (!document.querySelector("#app .sb .sbr")) {
    if (!R.t0) R.t0 = Date.now();
    pg.insertAdjacentHTML("afterend", '<span class="sbr" title="Durée de la session (l’anneau fait un tour en 25 min)"><span class="sbri"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" class="sbr0"/><circle cx="18" cy="18" r="15" class="sbr1" id="sbr1"/></svg>' + icn("clock") + '</span><b id="sbrt">0:00</b></span>');
  }
  sbrTick();
}
function sbrTick() {
  const t = $("sbrt"),
    c = $("sbr1");
  if (!t || !c || !R.run) return;
  const s = Math.floor((Date.now() - (R.t0 || Date.now())) / 1000),
    C = 2 * Math.PI * 15;
  t.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  c.style.strokeDasharray = C;
  c.style.strokeDashoffset = C * (1 - (s % 1500) / 1500);
}
setInterval(() => R && R.run && sbrTick(), 1000);
if (typeof render == "function") {
  const _rsf = render;
  render = function () {
    const r = _rsf.apply(this, arguments);
    try {
      goldTick();
      sbFrieze();
    } catch (e) {}
    return r;
  };
}
// ---- courbe des notes redessinée : trait en dégradé lumineux, points colorés selon la note, tracé animé ----
if (typeof chart == "function") {
  const _chart = chart;
  chart = function () {
    let h = _chart.apply(this, arguments);
    if (!/class="chw"/.test(h) || !CHD || !CHD.length) return h;
    const defs = '<linearGradient id="cgl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="color-mix(in srgb, var(--pa) 55%, #bf5af2)"/><stop offset="1" stop-color="color-mix(in srgb, var(--pa) 60%, #64d2ff)"/></linearGradient><filter id="cglow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    h = h.replace("<defs>", "<defs>" + defs);
    h = h.replace('fill="none" stroke="var(--ac)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>', 'fill="none" stroke="url(#cgl)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" filter="url(#cglow)" pathLength="1" class="chln"/>');
    const dots = CHD.map((o, i) => '<circle class="chpt" cx="' + CHX[i].toFixed(1) + '" cy="' + (12 + ((20 - o.s) / 20) * 172).toFixed(1) + '" r="' + (CHD.length > 30 ? 2 : 3.2) + '" fill="' + (o.s >= 14 ? "#30d158" : o.s >= 10 ? "#ff9f0a" : "#ff453a") + '" style="--d:' + i + '"/>').join("");
    const k = h.indexOf("</svg>", h.indexOf('class="chw"'));
    return k > 0 ? h.slice(0, k) + dots + h.slice(k) : h;
  };
}
