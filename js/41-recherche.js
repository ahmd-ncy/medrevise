// ================= Recherche universelle (Ctrl+K / ⌘K) =================
let SR = { q: "", f: "tout", open: {}, sel: 0 };
const SR_CAT = [
  ["ch", "Chapitres", "book", "#0a84ff"],
  ["lv", "Livrets", "file", "#5e5ce6"],
  ["qc", "QCM", "exam", "#bf5af2"],
  ["fc", "Flashcards", "cards", "#ff9f0a"],
  ["gl", "Glossaire", "bulb", "#30d158"],
  ["3d", "Structures 3D", "atlas", "#30b0c7"],
];
function srOpen() {
  if (typeof gloLoadNoms == "function") gloLoadNoms();
  let o = $("srov");
  if (!o) {
    o = document.createElement("div");
    o.id = "srov";
    o.className = "srov";
    o.onclick = (e) => e.target === o && srClose();
    o.innerHTML =
      '<div class="srb" role="dialog" aria-label="Recherche"><div class="srh">' + icn("search") +
      '<input id="srq" type="search" placeholder="Rechercher dans MedRevise…" autocomplete="off"><kbd class="srk">Échap</kbd></div><div class="srf" id="srf"></div><div class="srr" id="srr"></div></div>';
    document.body.appendChild(o);
    const i = $("srq");
    i.value = SR.q;
    i.oninput = () => {
      SR.q = i.value;
      SR.open = {};
      SR.sel = 0;
      clearTimeout(SR.t);
      SR.t = setTimeout(srPaint, 90);
    };
    i.onkeydown = (e) => {
      const it = [...document.querySelectorAll("#srr [data-go]")];
      if (e.key == "ArrowDown" || e.key == "ArrowUp") {
        e.preventDefault();
        SR.sel = Math.max(0, Math.min(it.length - 1, SR.sel + (e.key == "ArrowDown" ? 1 : -1)));
        it.forEach((x, k) => x.classList.toggle("on", k == SR.sel));
        it[SR.sel] && it[SR.sel].scrollIntoView({ block: "nearest" });
      } else if (e.key == "Enter") {
        e.preventDefault();
        it[SR.sel] && it[SR.sel].click();
      } else if (e.key == "Escape") srClose();
    };
  }
  document.body.classList.add("srlock");
  // focus tout de suite (dans le geste de l'utilisateur, sinon le clavier ne s'ouvre pas sur iPhone
  // et les premières lettres tapées sont perdues), puis affichage des résultats
  $("srq").focus();
  srPaint();
}
function srClose() {
  const o = $("srov");
  if (o) o.remove();
  document.body.classList.remove("srlock");
}
addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && (e.key == "k" || e.key == "K")) {
    e.preventDefault();
    $("srov") ? srClose() : srOpen();
  }
});
function srHi(text, q, n) {
  const t = String(text || ""),
    low = t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  let i = q ? low.indexOf(q) : -1;
  const L = n || 90;
  let a = 0;
  if (i > L / 2) a = Math.max(0, i - Math.round(L / 3));
  let s = t.slice(a, a + L);
  if (low.length === t.length && i >= 0) {
    const j = i - a;
    s = esc(s.slice(0, j)) + "<mark>" + esc(s.slice(j, j + q.length)) + "</mark>" + esc(s.slice(j + q.length));
  } else s = esc(s);
  return (a ? "…" : "") + s + (a + L < t.length ? "…" : "");
}
function srScore(title, q, body) {
  const n = nz(title);
  if (n === q) return 0;
  if (n.startsWith(q)) return 1;
  if (new RegExp("(^|[\\s'’(-])" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(n)) return 2;
  if (n.includes(q)) return 3;
  if (body && nz(body).includes(q)) return 5;
  return -1;
}
function srFind(q) {
  const R2 = { ch: [], lv: [], qc: [], fc: [], gl: [], "3d": [] },
    recent = S.lcs || [];
  for (const c of S.chap) {
    const s = srScore(c.titre, q);
    if (s >= 0) R2.ch.push({ s: s - (recent.some((id) => (S.courses.find((x) => x.id == id) || {}).ch == c.id) ? 0.5 : 0), t: c.titre, sub: esc(M(c.mid).nom), col: M(c.mid).couleur, go: "chSheet('" + c.id + "')" });
  }
  for (const c of S.courses) {
    const s = srScore(c.titre, q, c.texte);
    if (s >= 0) R2.lv.push({ s: s - (recent.includes(c.id) ? 0.5 : 0), t: c.titre, sub: s >= 5 ? srHi(c.texte.replace(/[#*]/g, ""), q, 110) : esc(M((CH(c.ch) || {}).mid || "").nom || ""), raw: s >= 5, col: mof(c).couleur, go: "go('cours');R={id:'" + c.id + "'};render();scrollTo(0,0)" });
  }
  for (const x of S.qcm) {
    const body = x.props.map((p) => p.t).join(" · ") + " " + (x.expl || "");
    const s = srScore(x.enonce, q, body);
    if (s >= 0) R2.qc.push({ s: s + 1, t: x.enonce, sub: s >= 5 ? srHi(body, q, 100) : esc(CH(x.ch).titre || ""), raw: true, col: mof(x).couleur, item: x, go: "go('qcm');start('qcm',[SRI['" + x.id + "']])" });
  }
  for (const x of S.cards) {
    const s = srScore(x.recto, q, x.verso);
    if (s >= 0) R2.fc.push({ s: s + 1, t: x.recto, sub: srHi(x.verso, q, 100), raw: true, col: mof(x).couleur, item: x, go: "go('cards');start('cards',[SRI['" + x.id + "']])" });
  }
  if (typeof gloBuild == "function")
    for (const e of gloBuild()) {
      if (gloKind(e) == "3d") continue;
      const s = srScore(e.t, q, e.d);
      if (s >= 0) R2.gl.push({ s, t: e.t, sub: srHi(e.d, q, 100), raw: true, col: "#30d158", go: "gloSheet('" + esc(e.n).replace(/'/g, "\\'") + "')" });
    }
  if (typeof ATL == "object" && ATL.noms && atlasOk()) {
    const seen = new Set();
    for (const aid in ATL.noms) {
      const m = ATL.models.find((x) => x.id == aid);
      if (!m) continue;
      if (srScore(m.titre, q) >= 0 && !seen.has("A" + aid)) {
        seen.add("A" + aid);
        R2["3d"].push({ s: srScore(m.titre, q) - 0.5, t: "Atlas " + m.titre, sub: esc(m.sous || ""), col: "#30b0c7", go: "atlasGo('" + aid + "')" });
      }
      for (const t of ATL.noms[aid]) {
        const s = srScore(t, q);
        if (s < 0 || seen.has(t)) continue;
        seen.add(t);
        R2["3d"].push({ s: s + (m.cat == "corps" ? 0.3 : 0), t, sub: "Atlas " + esc(m.titre), col: "#30b0c7", go: "atlasGo('" + aid + "'," + JSON.stringify(t).replace(/"/g, "&quot;") + ")" });
      }
    }
  }
  for (const k in R2) R2[k].sort((a, b) => a.s - b.s || a.t.length - b.t.length);
  return R2;
}
window.SRI = {};
function srPaint() {
  const box = $("srr"),
    fb = $("srf");
  if (!box) return;
  const q = nz(SR.q);
  fb.innerHTML = [["tout", "Tout"]].concat(SR_CAT.filter((c) => c[0] != "3d" || atlasOk()).map((c) => [c[0], c[1]])).map((c) => '<button class="' + (SR.f == c[0] ? "on" : "") + '" onclick="SR.f=\'' + c[0] + "';SR.sel=0;srPaint()\">" + c[1] + "</button>").join("");
  if (q.length < 2) {
    // avant de taper : récents et programme du jour
    const rec = (S.lcs || []).map((id) => S.courses.find((x) => x.id == id)).filter(Boolean).slice(0, 4);
    let D = null;
    try {
      D = S.chap.length ? jPlan(1).days[0] : null;
    } catch (e) {}
    const td = D ? D.rev.concat(D.neu).slice(0, 4) : [];
    box.innerHTML =
      (rec.length ? '<p class="srs">Lus récemment</p>' + rec.map((c) => srRow({ t: c.titre, sub: esc(mof(c).nom), col: mof(c).couleur, go: "go('cours');R={id:'" + c.id + "'};render();scrollTo(0,0)" }, "file")).join("") : "") +
      (td.length ? '<p class="srs">Au programme aujourd’hui</p>' + td.map((r) => srRow({ t: r.c.titre, sub: esc(M(r.c.mid).nom), col: M(r.c.mid).couleur, go: "chSheet('" + r.c.id + "')" }, "cal")).join("") : "") +
      '<p class="srtip">Astuce : ' + (matchMedia("(pointer: fine)").matches ? "<kbd>Ctrl</kbd> + <kbd>K</kbd> ouvre la recherche de partout, <kbd>↑</kbd> <kbd>↓</kbd> pour choisir, <kbd>Entrée</kbd> pour ouvrir." : "tape au moins deux lettres.") + "</p>";
    srMark();
    return;
  }
  const R2 = srFind(q),
    tot = Object.values(R2).reduce((a, l) => a + l.length, 0);
  window.SRI = {};
  R2.qc.forEach((r) => (SRI[r.item.id] = r.item));
  R2.fc.forEach((r) => (SRI[r.item.id] = r.item));
  if (!tot) {
    box.innerHTML = '<div class="glempty">' + (typeof gloEmptyArt == "function" ? gloEmptyArt() : "") + "<b>Aucun résultat pour « " + esc(SR.q) + " »</b><small>Vérifie l’orthographe ou essaie un mot plus court.</small></div>";
    return;
  }
  // meilleur résultat : le plus pertinent toutes catégories confondues
  let best = null;
  if (SR.f == "tout")
    for (const [k] of SR_CAT) {
      const r = R2[k][0];
      if (r && r.s <= 1 && (!best || r.s < best.r.s)) best = { k, r };
    }
  let h = "";
  if (best) {
    const c = SR_CAT.find((x) => x[0] == best.k);
    h += '<button class="srbest" data-go style="--k:' + (best.r.col || c[3]) + '" onclick="srClose();' + best.r.go + '"><span>' + icn(c[2]) + "</span><div><small>Meilleur résultat · " + c[1] + "</small><b>" + srHi(best.r.t, q, 80) + "</b>" + (best.r.sub ? "<em>" + best.r.sub + "</em>" : "") + "</div>" + icn("chev") + "</button>";
  }
  for (const [k, name, ic, col] of SR_CAT) {
    if (SR.f != "tout" && SR.f != k) continue;
    let L = R2[k].filter((r) => !best || r !== best.r);
    if (!L.length) continue;
    const lim = SR.f == k || SR.open[k] ? 60 : 4;
    h +=
      '<div class="srg"><p class="srs"><span style="--k:' + col + '">' + icn(ic) + "</span>" + name + " <small>" + R2[k].length + "</small>" +
      (k == "qc" && L.length > 1 ? '<button class="srgo" onclick="srClose();go(\'qcm\');start(\'qcm\',Object.values(SRI).filter(x=>x.props).slice(0,40))">S’entraîner sur ces ' + Math.min(40, R2.qc.length) + " QCM</button>" : "") +
      (k == "fc" && L.length > 1 ? '<button class="srgo" onclick="srClose();go(\'cards\');start(\'cards\',Object.values(SRI).filter(x=>x.recto).slice(0,40))">Réviser ces cartes</button>' : "") +
      "</p>" + L.slice(0, lim).map((r) => srRow(r, ic, q)).join("") +
      (L.length > lim ? '<button class="srmore" onclick="SR.open.' + (k == "3d" ? "x3d" : k) + "=1;" + (k == "3d" ? "SR.open['3d']=1;" : "") + 'srPaint()">Voir les ' + L.length + " " + name.toLowerCase() + "</button>" : "") +
      "</div>";
  }
  box.innerHTML = h;
  srMark();
}
function srRow(r, ic, q) {
  return '<button class="srit" data-go style="--k:' + (r.col || "var(--pa)") + '" onclick="srClose();' + r.go + '"><i></i><div><b>' + (q ? srHi(r.t, q, 90) : esc(r.t)) + "</b>" + (r.sub ? "<small>" + r.sub + "</small>" : "") + "</div></button>";
}
function srMark() {
  const it = document.querySelectorAll("#srr [data-go]");
  it.forEach((x, k) => x.classList.toggle("on", k == SR.sel));
}
