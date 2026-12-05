// objectifs du jour faits / prévus (aujourd'hui seulement ; « – » s'il n'y en a pas)
const objTxt = () => {
  const d = dd(),
    o = d.o.slice(0, 3);
  return o.length ? o.filter(([t, n]) => OBJ[t].v(d) >= n).length + "/" + o.length : "–";
};
// ===== Accueil selon le moment · page qui se tourne (PDF) · atlas en vitrine =====
function momCard() {
  if (S.mom === 0 || !S.chap.length) return "";
  const h = new Date().getHours();
  let P = null;
  try {
    P = jPlan(2);
  } catch (e) {
    return "";
  }
  const D = P.days[0],
    T = P.days[1],
    it = (r, kind) => {
      const m = M(r.c.mid);
      return '<button class="momi' + (r.done ? " ok" : "") + '" style="--sc:' + m.couleur + '" onclick="chSheet(\'' + r.c.id + '\')"><i>' + (r.done ? icn("check") : kind == "neu" ? "J0" : "J" + ((typeof JS == "function" ? JS()[r.k] : null) || "")) + "</i><div><b>" + esc(r.c.titre) + "</b><small>" + esc(m.nom) + " · " + (kind == "neu" ? "nouveau chapitre" : "rappel") + "</small></div></button>";
    };
  if (h >= 5 && h < 12) {
    const all = D.neu.map((r) => it(r, "neu")).concat(D.rev.map((r) => it(r, "rev")));
    if (!all.length) return "";
    const left = D.neu.concat(D.rev).filter((r) => !r.done).length;
    return '<div class="mom mommat"><div class="momh"><span class="momk">' + icn("cal") + " Ce matin</span><h2>Ton programme du jour</h2><p>" + (left ? left + " chapitre" + (left > 1 ? "s" : "") + " au programme · environ " + fmtM(D.min || 0) : "Tout est fait pour aujourd’hui, bravo") + '</p></div><div class="moml">' + all.slice(0, 5).join("") + "</div></div>";
  }
  if (h >= 18 || h < 2) {
    const d0 = h < 2 ? day(-1) : day(),
      tm = (S.tm || {})[d0] || 0,
      an = (S.act || {})[d0] || 0,
      dn = (S.days || []).includes(d0),
      nx = T ? T.neu.length + T.rev.length : 0;
    return (
      '<div class="mom momsoir"><div class="momh"><span class="momk">' + icn("star") + " Ta journée</span><h2>" + (dn ? "Journée bouclée" : tm || an ? "Le bilan de ta journée" : "Pas encore travaillé aujourd’hui") + "</h2></div>" +
      '<div class="momk3"><div><b>' + fmtH(tm) + "</b><small>de travail</small></div><div><b>" + an + "</b><small>réponses</small></div><div><b>" + objTxt() + "</b><small>objectifs</small></div></div>" +
      (T ? '<div class="momt"><small>Demain</small>' + (nx ? T.neu.map((r) => it(r, "neu")).concat(T.rev.map((r) => it(r, "rev"))).slice(0, 3).join("") + (nx > 3 ? '<p class="m">et ' + (nx - 3) + " autre" + (nx - 3 > 1 ? "s" : "") + "</p>" : "") : '<p class="m">Rien de prévu : profite pour avancer un chapitre.</p>') + "</div>" : "") +
      "</div>"
    );
  }
  return "";
}
// page qui se tourne quand on change de page dans un PDF
if (typeof pdfGo == "function") {
  const _pg = pdfGo;
  pdfGo = async function (p, rel) {
    const w = $("pgw");
    const anim = w && !uiCalm() && (rel || (S.pp && PD && S.pp[PD.id] != p));
    const dir = rel ? (p > 0 ? 1 : -1) : PD && S.pp && S.pp[PD.id] > p ? -1 : 1;
    if (anim) {
      w.classList.remove("ptin", "ptinb");
      w.classList.add(dir > 0 ? "ptout" : "ptoutb");
    }
    const r = await _pg.apply(this, arguments);
    const w2 = $("pgw");
    if (anim && w2) {
      w2.classList.remove("ptout", "ptoutb");
      void w2.offsetWidth;
      w2.classList.add(dir > 0 ? "ptin" : "ptinb");
      setTimeout(() => w2.classList.remove("ptin", "ptinb"), 520);
    }
    return r;
  };
}
if (typeof render == "function") {
  const _rmo = render;
  render = function () {
    const r = _rmo.apply(this, arguments);
    try {
      if (tab == "home" && !R.run && !document.querySelector(".mom")) {
        const c = momCard(),
          a = document.querySelector("#app .hwg1") || document.querySelector("#app .obc") || document.querySelector("#app .wkcard") || document.querySelector("#app .hwtop");
        if (c && a) a.insertAdjacentHTML("afterend", c);
      }
    } catch (e) {}
    return r;
  };
}
