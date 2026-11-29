// ===== Réglages imposés : barre capsule et effets toujours actifs (choix d'Ahmad) · tuile Records refaite =====
const FIXED_ON = ["anim", "dfont", "tod", "zglow", "zgold", "mom", "ssn", "vlight"];
function fixLook() {
  FIXED_ON.forEach((k) => delete S[k]);
  S.navs = "capsule";
}
if (typeof applyLook == "function") {
  const _alk = applyLook;
  applyLook = function () {
    fixLook();
    return _alk.apply(this, arguments);
  };
}
// la page Apparence ne propose plus ces choix
if (typeof appearance == "function") {
  const _app = appearance;
  appearance = function () {
    let h = _app.apply(this, arguments);
    const d = document.createElement("div");
    d.innerHTML = h;
    d.querySelectorAll(".aprw").forEach((r) => {
      const t = (r.querySelector(".aprwt b") || {}).textContent || "";
      if (/^(Animations|Titres élégants|Teinte selon l’heure|Reflet de lumière|Motif qui se dore|Accueil selon le moment|Touches de saison|Zellige au toucher)$/.test(t.trim())) r.remove();
    });
    const nav = d.querySelector(".apnav");
    if (nav) {
      const hd = nav.previousElementSibling;
      if (hd && /Barre de navigation/.test(hd.textContent)) hd.remove();
      nav.remove();
    }
    return d.innerHTML;
  };
}

// ---- Records : une vitrine de trophées lisible, avec la date de chaque record ----
function prRecords() {
  const tm = Object.values(S.tm || {}).reduce((a, b) => a + b, 0),
    acts = Object.entries(S.act || {}),
    bd = acts.length ? acts.reduce((a, b) => (b[1] > a[1] ? b : a)) : null,
    bh = S.hist.length ? S.hist.reduce((a, b) => (b.s > a.s ? b : a)) : null,
    bs = prBestStreak(),
    cur = flame(),
    tms = Object.entries(S.tm || {}),
    bt = tms.length ? tms.reduce((a, b) => (b[1] > a[1] ? b : a)) : null,
    fd = (d) => (d ? new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: d.slice(0, 4) != day().slice(0, 4) ? "numeric" : undefined }) : ""),
    rows = [
      ["flame", "#ff9f0a", "#ff5e3a", "Meilleure série", bs ? bs + " jour" + (bs > 1 ? "s" : "") : "–", cur ? "Série actuelle : " + cur + " j" + (bs && cur >= bs ? " · c’est ton record !" : "") : "Boucle une journée pour lancer ta série", bs ? Math.min(1, cur / bs) : 0],
      ["target", "#0a84ff", "#5e5ce6", "Meilleure note", bh ? pf(Math.round(bh.s * 10) / 10) + "/20" : "–", bh ? "le " + fd(bh.d) + " · " + bh.n + " question" + (bh.n > 1 ? "s" : "") : "Fais une session de QCM", bh ? bh.s / 20 : 0],
      ["spark", "#bf5af2", "#ff375f", "Journée la plus active", bd && bd[1] ? bd[1] + " réponse" + (bd[1] > 1 ? "s" : "") : "–", bd && bd[1] ? "le " + fd(bd[0]) : "QCM et flashcards confondus", 0],
      ["clock", "#30d158", "#30b0c7", "Plus longue journée", bt && bt[1] ? fmtH(bt[1]) : "–", bt && bt[1] ? "le " + fd(bt[0]) + " · " + fmtH(tm) + " au total" : "Le temps de travail se compte tout seul", 0],
    ];
  return (
    '<div class="prc rcd"><div class="prh"><b>' + icn("trophy") + ' Records</b><small class="m">Tes meilleurs moments</small></div><div class="rcdl">' +
    rows
      .map(
        (r) =>
          '<div class="rcdi" style="--a:' + r[1] + ";--b:" + r[2] + '"><span class="rcdm">' + icn(r[0]) + '</span><div class="rcdt"><small>' + r[3] + "</small><b>" + r[4] + "</b><em>" + r[5] + "</em>" + (r[6] ? '<i class="rcdp"><s style="width:' + Math.round(r[6] * 100) + '%"></s></i>' : "") + "</div></div>",
      )
      .join("") +
    "</div></div>"
  );
}
