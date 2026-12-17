// ===== QCM : nouvelle présentation, bouton toujours visible en bas, correction animée =====
function qcm() {
  const q = R.q[R.i],
    m = mof(q),
    ex = R.mode == "exam",
    last = R.i == R.q.length - 1,
    nsel = R.sel.length;
  const pr = q.props
    .map((p, j) => {
      const on = R.sel.includes(j);
      let cl = on ? " sel" : "",
        ic = "",
        lab = "";
      if (R.v) {
        if (p.ok === true) {
          cl = on ? " ok" : " miss";
          ic = on ? icn("check") : icn("alert");
          lab = on ? "" : "À cocher";
        } else if (on) {
          cl = " ko";
          ic = "✕";
          lab = "Fausse";
        } else cl = " no";
      }
      return (
        '<label class="qzo' + cl + '" style="--d:' + j + '"><input type="checkbox" ' + (on ? "checked " : "") + (R.v ? "disabled " : "") + 'onchange="tog(' + j + ')"><i class="qzl">' + esc(p.l) + "</i><span>" + mt(p.t) + "</span>" +
        (R.v ? '<em class="qzs">' + (lab ? "<small>" + lab + "</small>" : "") + ic + "</em>" : '<em class="qzc" aria-hidden="true"></em>') +
        "</label>"
      );
    })
    .join("");
  const st = R.g === null ? "nv" : R.g ? "good" : R.pt > 0 ? "part" : "bad",
    res = R.v
      ? '<div class="qzr ' + st + '" id="qzr"><div class="qzrh"><span class="qzri">' + (st == "good" ? icn("check") : st == "part" ? '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="8" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M12 4a8 8 0 0 1 0 16z" fill="#fff"/></svg>' : st == "bad" ? "✕" : "?") + "</span><div><b>" +
        (st == "nv" ? "Correction non vérifiée" : st == "good" ? "Bravo, tout juste" : st == "part" ? "Presque" : "Raté, regarde la correction") +
        "</b><small>" + (st == "nv" ? "Les bonnes réponses ne sont pas encore connues" : '<span class="qzpts" data-v="' + (R.pt || 0) + '">' + pf(R.pt || 0) + "</span> point" + ((R.pt || 0) > 1 ? "s" : "") + " sur 1") + "</small></div></div>" +
        (R.fsu ? '<p class="qzfs">' + icn("alert") + " <b>Faux sûr :</b> tu étais sûr(e) de toi. Notion à revoir en priorité.</p>" : "") +
        (q.expl ? '<p class="qzx">' + mt(q.expl) + "</p>" : "") +
        '<div class="qzt">' + srcBtn(q) + '<button class="b aib" onclick="aiQcm()">Expliquer avec l’IA</button>' + aiTag(q) + "</div></div>"
      : "";
  const bar =
    '<div class="qzbar"><div class="qzbi">' +
    (R.v
      ? '<span class="qzbp ' + st + '">' + (st == "good" ? "✓ 1 point" : st == "part" ? "+" + pf(R.pt) + " point" : st == "bad" ? "✕ 0 point" : "? non vérifié") + "</span>"
      : "<small>" + (nsel ? nsel + " proposition" + (nsel > 1 ? "s" : "") + " cochée" + (nsel > 1 ? "s" : "") : "Coche une ou plusieurs propositions") + "</small>") +
    "</div>" +
    (R.v
      ? '<button class="qzgo" onclick="nextQ()">' + (last ? "Terminer" : "Suivant") + " <kbd>Entrée</kbd></button>"
      : '<button class="qzgo" ' + (nsel && (!R.cf || R.conf) ? "" : "disabled") + ' onclick="chk()">' + (ex ? (last ? "Terminer" : "Valider et suivant") : "Valider") + " <kbd>Entrée</kbd></button>") +
    "</div>";
  return (
    sbar() +
    '<div class="qz' + (R.v ? " qzv" : "") + '" style="--sc:' + m.couleur + '">' +
    '<div class="qzh"><span class="qzue">' + ICO(m) + " " + esc(m.nom) + '</span><span class="qzch">' + esc(CH(q.ch).titre) + "</span>" + (q.ai ? '<span class="qzai">IA, non vérifié</span>' : "") + "</div>" +
    '<h2 class="qzq">' + mt(q.enonce) + "</h2>" +
    (R.v ? "" : '<p class="qzi">Coche toutes les propositions exactes (une ou plusieurs). Raccourcis : touches A à ' + esc(q.props[q.props.length - 1].l) + ".</p>") +
    im(q.img) +
    '<div class="qzp">' + pr + "</div></div>" +
    res +
    (R.v && R.g === false
      ? '<div class="qzec"><div class="lb">Pourquoi cette erreur ? <small>(facultatif)</small></div>' + chips([["i", "Je ne savais pas"], ["c", "Confusion"], ["p", "Piège d’énoncé"], ["a", "Inattention"]], R.ec || "", "sec") + "</div>"
      : "") +
    (!R.v && R.cf ? '<div class="qzec"><div class="lb">Ta certitude</div>' + chips([["s", "Sûr(e)"], ["h", "Hésitant(e)"], ["a", "Au hasard"]], R.conf, "sc") + "</div>" : "") +
    bar
  );
}
// après la correction : la note défile et le bilan se montre s'il est caché
// la barre d'action est sortie de la page (sinon les animations de page l'empêchent de rester en bas)
function qzBar() {
  document.querySelectorAll("body > .qzbar").forEach((e) => e.remove());
  const b = document.querySelector("#app .qzbar");
  document.body.classList.toggle("qzon", !!b);
  if (b) document.body.appendChild(b);
  qzPad();
  requestAnimationFrame(qzPad); // une fois le mode focus appliqué (la barre change alors de hauteur)
}
// réserve sous la question exactement la place prise par la barre (et la barre d'onglets),
// pour que la dernière proposition ne passe jamais dessous, quel que soit le téléphone
function qzPad() {
  const b = document.querySelector("body > .qzbar");
  if (!b) return document.documentElement.style.removeProperty("--qzpad");
  const top = b.getBoundingClientRect().top;
  document.documentElement.style.setProperty("--qzpad", Math.max(100, Math.ceil(innerHeight - top + 20)) + "px");
}
addEventListener("resize", () => document.body.classList.contains("qzon") && qzPad(), { passive: true });
function qzAfter() {
  qzBar();
  if (tab != "qcm" || !R.run || !R.v) return;
  const key = R.i + ":" + (R.q[R.i] || {}).id;
  if (R.qza == key) return;
  R.qza = key;
  const r = $("qzr");
  if (r) {
    const b = r.getBoundingClientRect();
    if (b.top > innerHeight - 140) setTimeout(() => r.scrollIntoView({ behavior: S.anim === 0 ? "auto" : "smooth", block: "center" }), 380);
  }
  const el = document.querySelector(".qzpts");
  if (!el || S.anim === 0) return;
  const end = +el.dataset.v || 0,
    t0 = performance.now();
  const step = (now) => {
    const k = Math.min(1, (now - t0) / 650),
      v = end * (1 - Math.pow(1 - k, 3));
    el.textContent = pf(Math.round(v * 10) / 10);
    if (k < 1 && el.isConnected) requestAnimationFrame(step);
    else el.textContent = pf(end);
  };
  requestAnimationFrame(step);
}
// clavier : Entrée pour valider / passer, lettres pour cocher
addEventListener("keydown", (e) => {
  if (tab != "qcm" || !R.run || !R.q || $("md") || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  const q = R.q[R.i];
  if (!q || !q.props) return;
  if (e.key == "Enter") {
    const b = document.querySelector(".qzgo");
    if (b && !b.disabled) {
      e.preventDefault();
      b.click();
    }
    return;
  }
  if (!R.v && /^[a-zA-Z]$/.test(e.key)) {
    const j = q.props.findIndex((p) => String(p.l).toLowerCase() == e.key.toLowerCase());
    if (j >= 0) {
      e.preventDefault();
      tog(j);
    }
  }
});
if (typeof render == "function") {
  const _rqz = render;
  render = function () {
    const r = _rqz.apply(this, arguments);
    try {
      qzAfter();
    } catch (e) {}
    return r;
  };
}
