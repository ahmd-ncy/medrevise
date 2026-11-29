// ===== Flashcards à glisser : à droite « Bien », à gauche « À revoir » (une fois la réponse vue) =====
function swMount() {
  if (tab != "cards" || !R.run) return;
  const fl = document.querySelector("#app .flip.fl2");
  if (!fl || fl.dataset.sw) return;
  fl.dataset.sw = 1;
  if (!fl.querySelector(".swst")) fl.insertAdjacentHTML("beforeend", '<span class="swst swko">À revoir</span><span class="swst swok">Bien</span>');
  let x0 = 0,
    y0 = 0,
    dx = 0,
    drag = false,
    moved = false,
    id = null;
  const set = (x) => {
    const r = Math.max(-1, Math.min(1, x / 160));
    fl.style.transform = "translateX(" + x + "px) rotate(" + r * 8 + "deg)";
    fl.style.setProperty("--sko", Math.max(0, -r));
    fl.style.setProperty("--sok", Math.max(0, r));
  };
  fl.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    x0 = e.clientX;
    y0 = e.clientY;
    dx = 0;
    drag = true;
    moved = false;
    id = e.pointerId;
  });
  fl.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId != id) return;
    dx = e.clientX - x0;
    const dy = e.clientY - y0;
    if (!moved && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      moved = true;
      fl.setPointerCapture(id);
      fl.classList.add("swdrag");
    }
    if (moved) set(R.seen ? dx : dx * 0.35);
  });
  const end = () => {
    if (!drag) return;
    drag = false;
    fl.classList.remove("swdrag");
    if (moved && R.seen && Math.abs(dx) > 110) {
      const g = dx > 0 ? 3 : 1;
      fl.classList.add("swout");
      fl.style.transform = "translateX(" + (dx > 0 ? 1 : -1) * innerWidth + "px) rotate(" + (dx > 0 ? 24 : -24) + "deg)";
      if (typeof sndPlay == "function") sndPlay(g == 3 ? "ok" : "flip");
      setTimeout(() => rate(g), 230);
    } else {
      fl.classList.add("swback");
      set(0);
      setTimeout(() => fl.classList.remove("swback"), 300);
    }
  };
  fl.addEventListener("pointerup", end);
  fl.addEventListener("pointercancel", end);
  // un glissement ne doit pas retourner la carte
  fl.addEventListener(
    "click",
    (e) => {
      if (moved) {
        e.stopPropagation();
        e.preventDefault();
        moved = false;
      }
    },
    true,
  );
  const hint = document.querySelector("#app .swhint");
  if (!hint) fl.insertAdjacentHTML("afterend", '<p class="swhint">' + (matchMedia("(hover: none)").matches ? "Après la réponse : glisse à gauche pour « À revoir », à droite pour « Bien »" : "Après la réponse : fais glisser la carte, ou touches 1 à 4") + "</p>");
}
if (typeof render == "function") {
  const _rsw = render;
  render = function () {
    const r = _rsw.apply(this, arguments);
    try {
      swMount();
    } catch (e) {}
    return r;
  };
}
