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

// ---- Records : quatre tuiles, chacune avec son propre objet ----
// série = braises sur 7 jours · note = copie corrigée à l'encre rouge · journée active = page d'éphéméride · temps = cadran
function prRecords() {
  const tm = Object.values(S.tm || {}).reduce((a, b) => a + b, 0),
    acts = Object.entries(S.act || {}),
    bd = acts.length ? acts.reduce((a, b) => (b[1] > a[1] ? b : a)) : null,
    bh = S.hist.length ? S.hist.reduce((a, b) => (b.s > a.s ? b : a)) : null,
    bs = prBestStreak(),
    cur = flame(),
    tms = Object.entries(S.tm || {}),
    bt = tms.length ? tms.reduce((a, b) => (b[1] > a[1] ? b : a)) : null,
    fd = (d) => new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }),
    g = S.gel && S.gel.used ? S.gel.used : [];
  // 1. série : 7 braises pour les 7 derniers jours
  const embers = [6, 5, 4, 3, 2, 1, 0]
    .map((i) => {
      const d = day(-i),
        on = (S.days || []).includes(d),
        ge = g.includes(d);
      return '<i class="' + (on ? "on" : ge ? "ge" : "") + '"><svg viewBox="0 0 24 30"><path d="M12 1c2 6 9 9 9 17a9 9 0 0 1-18 0c0-5 3-8 5-11 .5 3 2 4.5 3.5 5-1-6 0-8 .5-11z"/></svg><b>' + new Date(d + "T12:00").toLocaleDateString("fr-FR", { weekday: "narrow" }) + "</b></i>";
    })
    .join("");
  const t1 =
    '<div class="rcx rk-fl"><div class="rkh"><small>Meilleure série</small><b>' + (bs ? bs + "<span> jour" + (bs > 1 ? "s" : "") + "</span>" : "–") + "</b></div>" +
    '<div class="rkem">' + embers + "</div><em>" + (cur ? "En cours : " + cur + " j" + (bs && cur >= bs ? " · record égalé !" : " · encore " + (bs - cur) + " pour le battre") : "Boucle une journée pour allumer la première braise") + "</em></div>";
  // 2. note : une copie quadrillée, la note entourée à l'encre rouge
  const t2 =
    '<div class="rcx rk-cp"><div class="rkcm"></div><small>Meilleure note</small>' +
    (bh
      ? '<div class="rkgr"><b>' + pf(Math.round(bh.s * 10) / 10) + "</b><span>/20</span><svg viewBox=\"0 0 140 70\" preserveAspectRatio=\"none\"><path d=\"M18 40c0-22 40-32 70-30 30 2 44 14 40 28-4 16-38 26-74 24-26-2-44-10-36-24\"/></svg></div><em>" + (bh.s >= 16 ? "Très bien !" : bh.s >= 12 ? "Bien" : "Peut mieux faire") + " · " + fd(bh.d) + " · " + bh.n + " QCM</em>"
      : '<div class="rkgr rkgr0"><b>–</b></div><em>Fais une session de QCM pour avoir ta première note</em>') +
    "</div>";
  // 3. journée la plus active : une page d'éphéméride
  const dd0 = bd && bd[1] ? new Date(bd[0] + "T12:00") : null;
  const t3 =
    '<div class="rcx rk-ca"><div class="rkcah">' + (dd0 ? dd0.toLocaleDateString("fr-FR", { month: "long" }) : "Éphéméride") + '</div><div class="rkcab"><b>' + (dd0 ? dd0.getDate() : "–") + "</b><span>" + (dd0 ? dd0.toLocaleDateString("fr-FR", { weekday: "long" }) : "") + "</span></div>" +
    '<div class="rkcaf"><small>Journée la plus active</small><em>' + (bd && bd[1] ? "<strong>" + bd[1] + "</strong> réponse" + (bd[1] > 1 ? "s" : "") : "Réponds à des QCM ou des cartes") + "</em></div></div>";
  // 4. plus longue journée : un cadran (un tour = 6 h)
  const secs = bt ? bt[1] : 0,
    C = 2 * Math.PI * 44,
    k = Math.min(1, secs / 21600),
    ticks = [...Array(12)].map((_, i) => '<path d="M60 10v' + (i % 3 ? 4 : 8) + '" transform="rotate(' + i * 30 + ' 60 60)"/>').join("");
  const t4 =
    '<div class="rcx rk-dl"><small>Plus longue journée</small><div class="rkdial"><svg viewBox="0 0 120 120"><g class="rkt">' + ticks + '</g><circle cx="60" cy="60" r="44" class="rkd0"/><circle cx="60" cy="60" r="44" class="rkd1" style="stroke-dasharray:' + C.toFixed(1) + ";stroke-dashoffset:" + (C * (1 - k)).toFixed(1) + '"/><path class="rkhand" d="M60 60V24" transform="rotate(' + (k * 360).toFixed(1) + ' 60 60)"/><circle cx="60" cy="60" r="4" class="rkdot"/></svg><b>' + (secs ? fmtH(secs) : "–") + "</b></div><em>" + (bt && secs ? fd(bt[0]) + " · " + fmtH(tm) + " au total" : "Le temps se compte tout seul pendant tes révisions") + "</em></div>";
  return '<div class="prc rcd2"><div class="prh"><b>' + icn("trophy") + ' Records</b><small class="m">Tes meilleurs moments</small></div><div class="rcxg">' + t1 + t2 + t3 + t4 + "</div></div>";
}
