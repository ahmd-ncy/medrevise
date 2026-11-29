// ===== Livrets : lettrines, séparateurs, mode papier, lecture immersive · touches de saison =====
function lvMount() {
  if (tab != "cours" || !R.id) return document.body.classList.remove("immr");
  const art = document.querySelector("#app .art");
  if (!art) return;
  art.classList.toggle("paper", !!S.paper);
  const rd = art.querySelector(".rd"),
    fsz = art.querySelector(".meta .fsz");
  if (fsz && !fsz.querySelector(".lvim")) {
    const b = document.createElement("button");
    b.className = "b lvim";
    b.setAttribute("aria-label", "Lecture immersive");
    b.title = "Lecture immersive";
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    b.onclick = () => (rd ? immOpen() : typeof pfs == "function" && pfs());
    fsz.insertBefore(b, fsz.querySelector(".ttsgo") ? fsz.children[1] : fsz.firstChild);
    if (rd) {
      const p = document.createElement("button");
      p.className = "b lvpa" + (S.paper ? " on" : "");
      p.setAttribute("aria-label", "Mode papier");
      p.title = "Mode papier";
      p.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>';
      p.onclick = () => {
        S.paper = S.paper ? 0 : 1;
        save();
        art.classList.toggle("paper", !!S.paper);
        p.classList.toggle("on", !!S.paper);
      };
      fsz.insertBefore(p, b.nextSibling);
    }
  }
  // lettrine : premier paragraphe de chaque partie
  if (rd && !rd.dataset.lv) {
    rd.dataset.lv = 1;
    [...rd.children].forEach((el, i, all) => {
      if (el.tagName == "P" && (i == 0 || all[i - 1].classList.contains("h3")) && el.textContent.trim().length > 60) el.classList.add("lvdc");
    });
  }
  if (document.body.classList.contains("immr")) immTick();
}
// lecture immersive : rien autour, barre fine avec le temps restant
function immOpen() {
  document.body.classList.add("immr");
  if (!$("immb")) {
    const b = document.createElement("div");
    b.id = "immb";
    b.innerHTML = '<i id="immp"></i><span id="immt"></span><button onclick="immClose()" aria-label="Quitter la lecture immersive">✕</button>';
    document.body.appendChild(b);
  }
  scrollTo(0, 0);
  immTick();
}
function immClose() {
  document.body.classList.remove("immr");
  const b = $("immb");
  if (b) b.remove();
}
function immTick() {
  const rd = document.querySelector("#app .rd"),
    p = $("immp"),
    t = $("immt");
  if (!rd || !p) return;
  const r = rd.getBoundingClientRect(),
    tot = Math.max(1, r.height - innerHeight * 0.6),
    k = Math.min(1, Math.max(0, -r.top / tot)),
    words = rd.textContent.split(/\s+/).length,
    left = Math.max(0, Math.round((words * (1 - k)) / 220));
  p.style.width = Math.round(k * 100) + "%";
  t.textContent = k >= 0.99 ? "Livret terminé" : left <= 1 ? "Moins d’une minute restante" : left + " min restantes";
}
addEventListener("scroll", () => document.body.classList.contains("immr") && immTick(), { passive: true });
addEventListener("keydown", (e) => e.key == "Escape" && document.body.classList.contains("immr") && immClose());

// ---- touches de saison ----
function ssnNow() {
  const d = day(),
    md = d.slice(5),
    ex = S.exam && S.exam >= d ? Math.ceil((new Date(S.exam) - new Date(d)) / 864e5) : null;
  if (ex !== null && ex <= 14) return { k: "conc", t: ex ? "J-" + ex + " : dernière ligne droite" : "C’est le jour J, courage !" };
  // Ramadan (dates approximatives, à un jour près selon l'observation de la lune)
  const RAM = [["2027-02-08", "2027-03-09"], ["2028-01-28", "2028-02-26"], ["2029-01-16", "2029-02-14"]];
  if (RAM.some(([a, b]) => d >= a && d <= b)) return { k: "ram", t: "Ramadan Moubarak" };
  if (md >= "12-01" || md <= "02-28") return { k: "hiver", t: "" };
  if (md >= "03-20" && md <= "05-31") return { k: "print", t: "" };
  if (md >= "06-21" && md <= "08-31") return { k: "ete", t: "" };
  return null;
}
const SSN_ART = {
  hiver: '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><g transform="translate(40 34)"><path d="M0-16V16M-14-8 14 8M-14 8 14-8"/><path d="M-4-12 0-16 4-12M-4 12 0 16 4 12"/></g><g transform="translate(86 20) scale(.55)"><path d="M0-16V16M-14-8 14 8M-14 8 14-8"/></g><g transform="translate(96 60) scale(.4)"><path d="M0-16V16M-14-8 14 8M-14 8 14-8"/></g></g>',
  ram: '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M62 14a24 24 0 1 0 22 34A20 20 0 1 1 62 14z" fill="currentColor" fill-opacity=".18"/><path d="M98 22l2 5 5 .4-4 3 1.4 5-4.4-2.8-4.4 2.8 1.4-5-4-3 5-.4z" fill="currentColor"/><path d="M20 4v10M14 14h12l-2 4v14a4 4 0 0 1-8 0V18z"/><path d="M20 36v6"/></g>',
  print: '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M6 64C30 50 52 40 104 30"/><path d="M40 47c-2-8 4-12 8-10M70 38c-1-8 6-11 10-8"/>' + [[48, 37], [80, 30], [28, 54], [96, 24]].map(([x, y]) => '<g transform="translate(' + x + " " + y + ')">' + [0, 72, 144, 216, 288].map((r) => '<ellipse rx="3.4" ry="6" transform="rotate(' + r + ') translate(0 -5)" fill="currentColor" fill-opacity=".35"/>').join("") + "</g>").join("") + "</g>",
  ete: '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="70" cy="36" r="13" fill="currentColor" fill-opacity=".2"/>' + [0, 45, 90, 135, 180, 225, 270, 315].map((r) => '<path d="M70 14v-6" transform="rotate(' + r + ' 70 36)"/>').join("") + "</g>",
  conc: '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M40 60c-14-8-20-24-14-40M80 60c14-8 20-24 14-40"/>' + [0, 1, 2, 3].map((i) => '<ellipse cx="' + (28 - i * 1) + '" cy="' + (50 - i * 10) + '" rx="3" ry="6" transform="rotate(-30 ' + (28 - i) + " " + (50 - i * 10) + ')" fill="currentColor" fill-opacity=".3"/><ellipse cx="' + (92 + i * 1) + '" cy="' + (50 - i * 10) + '" rx="3" ry="6" transform="rotate(30 ' + (92 + i) + " " + (50 - i * 10) + ')" fill="currentColor" fill-opacity=".3"/>').join("") + '<path d="M60 22l3 7 7 .6-5.4 4.6 1.7 7-6.3-3.8-6.3 3.8 1.7-7-5.4-4.6 7-.6z" fill="currentColor"/></g>',
};
function ssnMount() {
  const s = S.ssn === 0 ? null : ssnNow();
  document.documentElement.dataset.ssn = s ? s.k : "";
  if (!s || tab != "home" || R.run) return;
  const top = document.querySelector("#app .hwtop");
  if (!top || top.querySelector(".ssn")) return;
  top.style.position = "relative";
  top.insertAdjacentHTML("beforeend", '<svg class="ssn ssn-' + s.k + '" viewBox="0 0 120 80" aria-hidden="true">' + SSN_ART[s.k] + "</svg>");
  if (s.t) {
    const p = top.querySelector(".hwtt p");
    if (p) p.insertAdjacentHTML("beforebegin", '<span class="ssnt">' + esc(s.t) + "</span>");
  }
}
if (typeof render == "function") {
  const _rlv = render;
  render = function () {
    const r = _rlv.apply(this, arguments);
    try {
      lvMount();
      ssnMount();
    } catch (e) {}
    return r;
  };
}
