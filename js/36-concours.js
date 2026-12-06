// ================= Page Concours : compte à rebours, examens blancs, carte des points faibles =================
function concExam(f, n, min) {
  go("qcm");
  Object.assign(R, { f: f, n: n, mode: "exam", tm: "t", tv: min });
  start("qcm");
}
function concPage() {
  const ex = S.exam && S.exam >= day() ? S.exam : null,
    jr = ex ? Math.ceil((new Date(ex) - new Date(day())) / 864e5) : null,
    st = S.chap.filter((c) => S.jm && S.jm[c.id]).length,
    pc = S.chap.length ? st / S.chap.length : 0,
    exams = S.hist.filter((h) => h.ex).slice(-8),
    C = 2 * Math.PI * 46,
    ok = Object.values(S.cs || {}).reduce((a, x) => a + (x.ok || 0), 0),
    nn = Object.values(S.cs || {}).reduce((a, x) => a + (x.n || 0), 0),
    rate = nn ? ok / nn : 0,
    wk = Math.max(1, Math.ceil((jr || 0) / 7));
  const exCard = (f, t, sub, n, min, col, ic) => {
    const avail = (() => {
      const o = R.f;
      R.f = f;
      const k = pick("qcm").length;
      R.f = o;
      return k;
    })();
    return (
      '<button class="cxe" style="--sc:' + col + '" onclick="concExam(\'' + f + "'," + n + "," + min + ')"' + (avail ? "" : " disabled") + '><span class="cxei">' + ic + "</span><small>Examen blanc</small><b>" + t + "</b><em>" + Math.min(n, avail) + " questions · " + min + " min" + (avail ? "" : " · aucun QCM") + "</em>" + (sub ? "<i>" + sub + "</i>" : "") + "</button>"
    );
  };
  const heat = S.mat
    .map((m) => {
      const cc = S.chap.filter((c) => c.mid === m.id);
      if (!cc.length) return "";
      return (
        '<div class="cxh"><div class="cxhh">' + ICOA(m) + "<b>" + esc(m.nom) + "</b></div><div class=\"cxhg\">" +
        cc
          .map((c, i) => {
            const t = (S.cs || {})[c.id],
              r = t && t.n ? t.ok / t.n : null,
              col = r === null ? "var(--pfill, rgba(127,127,127,.18))" : r >= 0.8 ? "#30d158" : r >= 0.6 ? "#a3d84a" : r >= 0.4 ? "#ff9f0a" : "#ff453a";
            return '<button style="--h:' + col + '" title="' + esc(c.titre) + (r === null ? " · pas encore travaillé" : " · " + Math.round(r * 100) + " %") + '" onclick="chSheet(\'' + c.id + '\')"><span>' + (i + 1) + "</span></button>";
          })
          .join("") +
        "</div></div>"
      );
    })
    .join("");
  return (
    '<div class="cxp"><div class="cxpt"><span class="cxk">Objectif concours</span>' +
    (ex
      ? '<div class="cxn"><b>' + (jr || "J") + "</b><span>" + (jr ? "jour" + (jr > 1 ? "s" : "") + "<br>avant le concours" : "C’est le jour J !") + "</span></div><p>" + new Date(ex + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(/^./, (x) => x.toUpperCase()) + " · environ " + wk + " semaine" + (wk > 1 ? "s" : "") + "</p>"
      : '<h1>Ton concours</h1><p>Ajoute la date pour lancer le compte à rebours.</p><button class="b" onclick="profGo(\'reg\')">Régler la date</button>') +
    // la convocation : un billet à souche, le compte à rebours en gros
    '</div><div class="cxtk"><span class="cxtkh">Convocation</span><b>' + (ex ? (jr ? "J-" + jr : "J") : "?") + "</b><small>" + (ex ? new Date(ex + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }) : "date à fixer") + '</small><span class="cxtkp"><i style="width:' + Math.round(pc * 100) + '%"></i></span><em>' + Math.round(pc * 100) + " % du programme commencé</em></div></div>" +
    '<div class="cxs"><div style="--k:#13a594">' + obSvg("books") + "<b>" + st + "/" + S.chap.length + "</b><small>chapitres commencés</small></div>" +
    '<div style="--k:#22b04f">' + obSvg("target") + "<b>" + Math.round(rate * 100) + " %</b><small>de réussite en QCM</small></div>" +
    '<div style="--k:#8a4be8">' + obSvg("copies") + "<b>" + exams.length + "</b><small>examen" + (exams.length > 1 ? "s" : "") + " blanc" + (exams.length > 1 ? "s" : "") + "</small></div>" +
    '<div style="--k:#e0951a">' + obSvg("balance") + "<b>" + (exams.length ? String(Math.round((exams.reduce((a, h) => a + h.s, 0) / exams.length) * 10) / 10).replace(".", ",") : "–") + "</b><small>moyenne aux examens</small></div></div>" +
    '<h3 class="libh">Examens blancs</h3><div class="cxeg">' +
    exCard("", "Toutes les UE", "Dans les conditions du concours", 40, 60, "#5e5ce6", icn("exam")) +
    S.mat.map((m) => exCard("m:" + m.id, esc(m.nom), "", 20, 30, m.couleur, ICO(m))).join("") +
    "</div>" +
    (exams.length
      ? '<h3 class="libh">Tes derniers examens</h3><div class="c cxhist">' +
        exams.map((h) => '<div><span style="height:' + Math.max(6, (h.s / 20) * 100) + "%;--k:" + (h.s >= 15 ? "#30d158" : h.s >= 10 ? "#0a84ff" : "#ff9f0a") + '"><b>' + String(h.s).replace(".", ",") + "</b></span><small>" + new Date(h.d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) + "</small></div>").join("") +
        "</div>"
      : "") +
    '<h3 class="libh">Carte des points faibles</h3><div class="c cxmap"><p class="m">Chaque case est un chapitre, colorée selon ta réussite en QCM. Touche une case pour t’entraîner dessus.</p>' + heat +
    '<div class="cxlg"><span style="--h:#ff453a"></span>moins de 40 %<span style="--h:#ff9f0a"></span>40-60 %<span style="--h:#a3d84a"></span>60-80 %<span style="--h:#30d158"></span>80 % et plus<span style="--h:var(--pfill, rgba(127,127,127,.18))"></span>pas encore travaillé</div></div>'
  );
}

// ---------- fenêtre « Où veux-tu aller ? » pour un chapitre ----------
function chSheet(id) {
  const c = CH(id);
  if (!c || !c.id) return;
  const m = M(c.mid),
    t = (S.cs || {})[id],
    r = t && t.n ? Math.round((t.ok / t.n) * 100) : null,
    nq = S.qcm.filter((q) => q.ch === id).length,
    nc = S.cards.filter((x) => x.ch === id).length,
    lv = S.courses.filter((x) => x.ch === id),
    i = S.chap.filter((x) => x.mid === c.mid).findIndex((x) => x.id === id) + 1;
  let o = $("chsh");
  if (!o) {
    o = document.createElement("div");
    o.id = "chsh";
    o.className = "netsh chsh";
    o.onclick = (ev) => ev.target === o && o.remove();
    document.body.appendChild(o);
  }
  const opt = (ic, col, tt, sub, fn, dis) =>
    '<button class="chso" style="--k:' + col + '" ' + (dis ? "disabled " : "") + 'onclick="$(\'chsh\').remove();' + fn + '"><span>' + icn(ic) + "</span><div><b>" + tt + "</b><small>" + sub + "</small></div>" + icn("chev") + "</button>";
  o.innerHTML =
    '<div class="netb chsb" style="--sc:' + m.couleur + '"><div class="chsh-h">' + ICOA(m) + '<div><small>' + esc(m.nom) + " · chapitre " + i + "</small><b>" + esc(c.titre) + '</b></div><button class="netx" onclick="$(\'chsh\').remove()" aria-label="Fermer">✕</button></div>' +
    '<div class="chsst"><span><b>' + (r === null ? "–" : r + " %") + "</b>réussite QCM</span><span><b>" + nq + "</b>QCM</span><span><b>" + nc + "</b>flashcards</span><span><b>" + lv.length + "</b>livret" + (lv.length > 1 ? "s" : "") + "</span></div>" +
    '<p class="chsq">Où veux-tu aller ?</p>' +
    opt("book", "#0a84ff", "Le cours", lv.length ? "Ouvrir « " + esc(lv[0].titre) + " »" : "Ouvrir la fiche de synthèse", lv.length ? "go('cours');R={id:'" + lv[0].id + "'};render();scrollTo(0,0)" : "openSyn('" + id + "')") +
    opt("exam", "#bf5af2", "Les QCM", nq ? nq + " question" + (nq > 1 ? "s" : "") + " de ce chapitre, déjà sélectionné" : "Aucun QCM pour ce chapitre", "chGo('qcm','" + id + "')", !nq) +
    opt("cards", "#ff9f0a", "Les flashcards", nc ? nc + " carte" + (nc > 1 ? "s" : "") + " de ce chapitre, déjà sélectionné" : "Aucune flashcard pour ce chapitre", "chGo('cards','" + id + "')", !nc) +
    "</div>";
}
function chGo(k, id) {
  const c = CH(id);
  go(k);
  Object.assign(R, { f: "c:" + id, ue: c.mid }, k == "cards" ? { due: false } : {});
  render();
  setTimeout(() => {
    const e = document.querySelector(".stch .on, .stl.on");
    if (e) e.scrollIntoView({ block: "center", behavior: "smooth" });
  }, 60);
}
