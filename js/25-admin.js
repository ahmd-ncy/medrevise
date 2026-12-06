// ================= Administration (Profil → Administration, administrateur seulement) =================
// Trois onglets : Vue d'ensemble (à faire, en ligne, depuis ta dernière visite, podium), Membres (liste dense, fiche),
// Codes (invitations). « Inviter » est accessible partout en un geste.
// Tout ce qui vient des membres (noms, bio, photo…) est échappé avant affichage : ce sont des données non fiables.
let AD = { list: null, inv: null, packs: [], q: "", f: "tous", fi: "actifs", err: "", since: null, sinceT: 0, shf: null };
const adPhoto = (p) => (p && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p) ? p : ""),
  adNum = (x) => (Number.isFinite(+x) ? +x : 0),
  adName = (m) => [m.prenom, m.nom].filter(Boolean).join(" ") || (m.email || "?").split("@")[0],
  adFirst = (m) => m.prenom || adName(m).split(" ")[0],
  adAv = (m, cls) => {
    const p = adPhoto(m.photo),
      h = Math.round(Math.abs(hash(String(m.user_id || m.email || ""))) * 137.508) % 360; // angle d'or : deux noms voisins, deux couleurs éloignées
    return '<span class="adp ' + (cls || "") + '" style="--ah:' + h + '">' + (p ? '<img src="' + p + '" alt="">' : esc(adName(m)[0].toUpperCase())) + "</span>";
  },
  adAgo = (d) => {
    if (!d) return "jamais";
    const s = (Date.now() - new Date(d)) / 1000;
    return s < 3600
      ? "il y a " + Math.max(1, Math.round(s / 60)) + " min"
      : s < 86400
        ? "il y a " + Math.round(s / 3600) + " h"
        : s < 86400 * 30
          ? "il y a " + Math.round(s / 86400) + " j"
          : "le " + new Date(d).toLocaleDateString("fr-FR");
  },
  // délai court : « 3 h », « 2 j », « 5 déc. »
  adShort = (t) => {
    const s = Math.abs(Date.now() - t) / 1000;
    return s < 3600 ? Math.max(1, Math.round(s / 60)) + " min" : s < 86400 ? Math.round(s / 3600) + " h" : s < 86400 * 30 ? Math.round(s / 86400) + " j" : new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  },
  adDate = (d) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }),
  // dernière présence : la plus récente entre la connexion et le dernier envoi du profil (toutes les ~4 min quand l'app est ouverte)
  adSeen = (m) => {
    const t = Math.max(m.maj ? +new Date(m.maj) : 0, m.derniere_connexion ? +new Date(m.derniere_connexion) : 0);
    return t ? new Date(t) : null;
  },
  adOnline = (m) => {
    const t = adSeen(m);
    return !!t && Date.now() - t < 6 * 60e3;
  },
  adSeenTxt = (m) => {
    const t = adSeen(m);
    return adOnline(m) ? '<b class="onl">En ligne</b>' : t ? "Vu " + adAgo(t) : "Jamais vu";
  },
  adSize = (n) => (n > 1e6 ? (n / 1e6).toFixed(1).replace(".", ",") + " Mo" : Math.max(1, Math.round(n / 1e3)) + " Ko"),
  adSt = (m) => {
    if (m.role == "admin") return ["ad", "Administrateur"];
    if (!m.expire) return ["ok", "Illimité"];
    const t = new Date(m.expire) - Date.now();
    return t <= 0 ? ["ko", "Terminé"] : t < 7 * 864e5 ? ["wn", "Fin dans " + adShort(Date.now() + t)] : ["ok", "Fin " + adDate(m.expire)];
  },
  adActive = (m) => m.role == "admin" || !m.expire || new Date(m.expire) > Date.now(),
  adSoon = (m) => m.role != "admin" && m.expire && new Date(m.expire) > Date.now() && new Date(m.expire) - Date.now() < 7 * 864e5,
  adDays = (m) => {
    const d = m.stats && m.stats.derniere;
    return d ? Math.round((new Date(day() + "T12:00") - new Date(d + "T12:00")) / 864e5) : 999;
  },
  // jamais commencé : inscrit depuis plus de 48 h et aucun QCM ni carte
  adNever = (m) => m.role != "admin" && adActive(m) && m.depuis && Date.now() - new Date(m.depuis) > 48 * 3600e3 && !adNum((m.stats || {}).qcm) && !adNum((m.stats || {}).cartes),
  // à relancer : actif mais rien fait depuis 3 jours ou plus (ou jamais commencé)
  adRelance = (m) => m.role != "admin" && adActive(m) && ((adDays(m) >= 3 && adDays(m) < 999) || adNever(m)),
  invState = (i) => (i.archive ? "archives" : i.utilise_le ? "utilises" : new Date(i.expire) < Date.now() ? "expires" : "actifs"),
  // heures jusqu'au 31 août à 23 h 59 (fin de l'année universitaire, rattrapages compris)
  adAout = () => {
    const n = new Date(),
      y = n.getMonth() > 7 || (n.getMonth() == 7 && n.getDate() == 31) ? n.getFullYear() + 1 : n.getFullYear();
    return Math.max(1, Math.round((new Date(y, 7, 31, 23, 59) - n) / 3600e3));
  },
  adMembers0 = () => (AD.list || []).filter((m) => m.role != "admin");
// compatibilité avec les anciens appels
const syInvLoad = () => adLoad();
async function adLoad() {
  let r = await SY.sb.rpc("admin_membres");
  AD.err = "";
  if (r.error) {
    if (/function|schema cache/i.test(r.error.message || "")) {
      AD.err = "Exécute de nouveau supabase.sql dans Supabase (SQL Editor) pour toute l’administration.";
      r = await SY.sb.rpc("liste_membres");
    }
    if (r.error) AD.err = syTr(r.error.message);
  }
  AD.list = r.data || [];
  const v = await SY.sb.rpc("liste_invitations");
  AD.inv = v.error ? [] : v.data || [];
  if (v.error && !AD.err) AD.err = syTr(v.error.message);
  try {
    const p = await SY.sb.from("packs").select("id,pour,titre,statut,cree").eq("statut", "attente").limit(50);
    AD.packs = p.error ? [] : p.data || [];
  } catch (e) {
    AD.packs = [];
  }
  adSince();
  adPaint();
}
function admin() {
  if (!AD.list) setTimeout(adLoad, 0);
  return '<div id="adm">' + adView() + "</div>";
}
function adPaint() {
  const e = $("adm");
  if (e) e.innerHTML = adView();
  // une feuille ouverte (prolonger, cours…) se met à jour avec les données
  const b = $("adshb");
  if (b && AD.shf) b.innerHTML = AD.shf();
  routeSync();
}
const adWide = () => innerWidth >= 1024;
function adView() {
  if (!AD.list) return adHead() + '<div class="skel" role="status"><i></i><i></i><i></i><span class="srx">Chargement…</span></div>';
  const v = R.at || "vue";
  if (R.adm && !(v == "mem" && adWide())) return adMember(R.adm);
  return (
    adHead() +
    (AD.err ? '<p class="wnl">' + esc(AD.err) + "</p>" : "") +
    (v == "cls" ? adCls() : v == "inv" ? adCodes() : v == "mem" ? (R.adm ? '<div class="admd"><div>' + adMembers() + '</div><div class="admdd">' + adMember(R.adm) + "</div></div>" : adMembers()) : adHome())
  );
}
function adTab(t) {
  R.at = t;
  R.adm = "";
  adPaint();
  scrollTo(0, 0);
}
// année universitaire : de septembre à août
const adYear = () => {
  const d = new Date(),
    y = d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1;
  return y + "–" + (y + 1);
};
function adHead() {
  const v = R.at || "vue",
    todo = AD.list ? adTodo().length : 0,
    pend = (AD.inv || []).filter((i) => invState(i) == "actifs").length,
    seg = (k, l, n) => '<button class="' + (v == k || (k == "vue" && v == "cls") ? "on" : "") + '" onclick="adTab(\'' + k + "')\">" + l + (n ? "<i>" + n + "</i>" : "") + "</button>";
  return (
    '<div class="adh"><button class="adbk" onclick="go(\'prof\')" aria-label="Retour au profil">' + icn("chev") + '</button><div class="adrgt"><small>Administration</small><h1>Registre de la promo</h1><em>' + (AD.list ? adMembers0().length + " inscrit" + (adMembers0().length > 1 ? "s" : "") + " · " : "") + "année " + adYear() + '</em></div><button class="adinvb" onclick="adInvite()">' + icn("plus") + " Inviter</button></div>" +
    '<div class="adseg" role="tablist">' + seg("vue", "Vue d’ensemble", todo) + seg("mem", "Membres") + seg("inv", "Codes", pend) + "</div>"
  );
}
// ---------- vue d'ensemble ----------
function adTodo() {
  const T = [],
    L = adMembers0();
  L.filter(adSoon).forEach((m) => T.push({ m, t: adFirst(m), s: "Fin dans " + adShort(+new Date(m.expire)), c: "wn", a: ["+30 j", "adExt('" + esc(m.user_id) + "',720)"] }));
  L.filter((m) => !adActive(m) && Date.now() - new Date(m.expire) < 30 * 864e5).forEach((m) => T.push({ m, t: adFirst(m), s: "Accès terminé il y a " + adShort(+new Date(m.expire)), c: "ko", a: ["Réactiver", "adExt('" + esc(m.user_id) + "',720)"] }));
  L.filter((m) => adActive(m) && adNever(m)).forEach((m) => T.push({ m, t: adFirst(m), s: "Jamais commencé", c: "wn", a: ["Écrire", "adWrite('" + esc(m.user_id) + "','new')"] }));
  L.filter((m) => adActive(m) && !adNever(m) && adDays(m) >= 3 && adDays(m) < 999)
    .sort((a, b) => adDays(a) - adDays(b))
    .forEach((m) => T.push({ m, t: adFirst(m), s: "Inactif depuis " + adDays(m) + " j", c: "", a: ["Écrire", "adWrite('" + esc(m.user_id) + "','back')"] }));
  (AD.inv || [])
    .filter((i) => invState(i) == "actifs" && new Date(i.expire) - Date.now() < 24 * 3600e3)
    .forEach((i) => T.push({ ic: "shield", t: "Code " + esc(i.code.slice(0, 4)) + (i.libelle ? " · " + esc(i.libelle) : ""), s: "Expire dans " + adShort(+new Date(i.expire)), c: "wn", a: ["Partager", "adShare('" + esc(i.code) + "')"] }));
  (AD.packs || [])
    .filter((p) => Date.now() - new Date(p.cree) > 3 * 864e5)
    .forEach((p) => {
      const m = (AD.list || []).find((x) => x.user_id == p.pour);
      T.push({ ic: "book", t: "Cours « " + esc(p.titre) + " »", s: (m ? esc(adFirst(m)) + " · " : "") + "sans réponse depuis " + adShort(+new Date(p.cree)), c: "", a: ["Annuler", "pkCancel('" + esc(p.id) + "','" + esc(p.pour) + "')"] });
    });
  return T;
}
function adHome() {
  const L = adMembers0(),
    act = L.filter(adActive).length,
    auj = L.filter((m) => adDays(m) == 0 || adOnline(m)).length,
    rel = L.filter(adRelance).length,
    on = (AD.list || []).filter((m) => adOnline(m) && m.role != "admin"),
    T = adTodo(),
    k = (n, l, f, cl, o, c) => '<button class="adk' + (cl ? " " + cl : "") + '" style="--k:' + c + '" onclick="AD.f=\'' + f + "';adTab('mem')\">" + obSvg(o) + "<b>" + n + "</b><small>" + l + "</small></button>";
  return (
    '<div class="adks">' + k(act + "<em>/" + L.length + "</em>", "Actifs", "actifs", "", "people", "#22b04f") + k(auj, "Aujourd’hui", "auj", "", "clock", "#1f8fe0") + k(rel, "À relancer", "relance", rel ? "wn" : "", "bell", rel ? "#ff8a00" : "#8e8e93") + "</div>" +
    (AD.since && AD.since.length
      ? '<div class="c adc"><div class="adch"><b>Depuis ta dernière visite</b><small>' + adShort(AD.sinceT) + "</small></div>" +
        AD.since.slice(0, 6).map((x) => (x.u ? '<button class="ads" onclick="adOpen(\'' + esc(x.u) + "')\">" : '<div class="ads">') + '<i class="' + x.c + '"></i><span>' + x.t + "</span>" + (x.u ? icn("chev") + "</button>" : "</div>")).join("") +
        "</div>"
      : "") +
    '<div class="c adc adcb"><div class="adch"><b>À faire</b>' + (T.length ? "<span>" + T.length + "</span>" : "") + "</div>" +
    (T.length
      ? T.slice(0, AD.todoAll ? 50 : 6)
          .map(
            (x) =>
              '<div class="adt">' + (x.m ? '<button class="adtw" onclick="adOpen(\'' + esc(x.m.user_id) + "')\">" + adAv(x.m, "sm") : '<span class="adtw"><span class="adti">' + icn(x.ic) + "</span>") +
              '<span class="adtt"><b>' + (x.m ? esc(x.t) : x.t) + '</b><small class="' + x.c + '">' + x.s + "</small></span>" + (x.m ? "</button>" : "</span>") +
              '<button class="b adta" onclick="' + x.a[1] + '">' + x.a[0] + "</button></div>",
          )
          .join("") + (T.length > 6 && !AD.todoAll ? '<button class="adall2" onclick="AD.todoAll=1;adPaint()">Tout voir · ' + T.length + icn("chev") + "</button>" : "")
      : '<p class="adok">' + icn("check") + " Rien à faire</p>") +
    "</div>" +
    (on.length
      ? '<div class="c adc"><div class="adch"><b>En ligne</b><span class="ok">' + on.length + '</span></div><div class="adon">' + on.map((m) => '<button onclick="adOpen(\'' + esc(m.user_id) + "')\">" + adAv(m) + "<small>" + esc(adFirst(m)) + "</small></button>").join("") + "</div></div>"
      : "") +
    adTop()
  );
}
// fil « Depuis ta dernière visite » : photo des chiffres de chaque membre gardée sur l'appareil, comparée à l'ouverture
function adSince() {
  if (AD.sinceDone) return;
  AD.sinceDone = 1;
  let old = null;
  try {
    old = JSON.parse(localStorage.getItem("mr_adsnap") || "null");
  } catch (e) {}
  const snap = { t: Date.now(), m: {}, i: {} };
  (AD.list || []).forEach((m) => {
    const s = m.stats || {};
    snap.m[m.user_id] = [adNum(s.qcm), adNum(s.flamme), adNum(s.cartes), adNum(s.jours)];
  });
  (AD.inv || []).forEach((i) => (snap.i[i.code] = i.utilise_le ? 1 : 0));
  if (old && old.m) {
    const out = [];
    (AD.list || []).forEach((m) => {
      if (m.role == "admin") return;
      const o = old.m[m.user_id],
        n = snap.m[m.user_id],
        nm = "<b>" + esc(adFirst(m)) + "</b>";
      const u = m.user_id;
      if (!o) return out.push({ u, c: "ok", t: nm + " a rejoint MedRevise", w: 3 });
      if (n[0] - o[0] >= 10) out.push({ u, c: "ok", t: nm + " +" + (n[0] - o[0]) + " QCM", w: n[0] - o[0] });
      if (o[1] >= 3 && n[1] == 0) out.push({ u, c: "ko", t: nm + " a perdu sa flamme (" + o[1] + " j)", w: 50 });
      else if (n[1] >= 7 && Math.floor(n[1] / 7) > Math.floor(o[1] / 7)) out.push({ u, c: "ok", t: nm + " : " + n[1] + " jours d’affilée", w: 40 });
      if (n[2] - o[2] >= 50 && n[0] - o[0] < 10) out.push({ u, c: "ok", t: nm + " +" + (n[2] - o[2]) + " cartes", w: (n[2] - o[2]) / 5 });
    });
    (AD.inv || []).forEach((i) => {
      if (i.utilise_le && old.i[i.code] === 0) out.push({ c: "ok", t: "Code " + esc(i.code.slice(0, 4)) + " utilisé" + (i.email ? " par " + esc(i.email.split("@")[0]) : ""), w: 60 });
    });
    AD.since = out.sort((a, b) => b.w - a.w);
    AD.sinceT = old.t;
  }
  try {
    localStorage.setItem("mr_adsnap", JSON.stringify(snap));
  } catch (e) {}
}
// ---------- classement ----------
const LCRIT = [
  ["pts", "Score", "star", (t) => adPts(t), (v) => v + " pts"],
  ["flamme", "Flamme", "flame", (t) => adNum(t.flamme), (v) => v + " j"],
  ["qcm", "QCM", "check", (t) => adNum(t.qcm), (v) => v + " QCM"],
  ["moy", "Moyenne", "target", (t) => (adNum(t.qcm) >= 10 && t.moy != null ? adNum(t.moy) : null), (v) => String(v).replace(".", ",") + "/20"],
  ["temps", "Temps", "clock", (t) => adNum(t.temps), (v) => fmtH(v * 60)],
  ["cartes", "Cartes", "cards", (t) => adNum(t.cartes), (v) => v + " cartes"],
];
// Score : régularité d'abord (journées bouclées, flamme), puis volume de travail.
const adPts = (t) =>
    Math.round(adNum(t.jours) * 10 + adNum(t.flamme) * 5 + adNum(t.qcm) + adNum(t.cartes) / 2 + adNum(t.temps) / 5),
  // médaille dessinée : ruban + disque dégradé + numéro
  adMedal = (r) =>
    '<svg class="mdl" viewBox="0 0 40 48" aria-label="' + r + (r == 1 ? "er" : "e") + '"><defs><linearGradient id="mg' + r + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + ["#fde68a", "#f1f5f9", "#fed7aa"][r - 1] + '"/><stop offset=".55" stop-color="' + ["#f59e0b", "#94a3b8", "#c2410c"][r - 1] + '"/><stop offset="1" stop-color="' + ["#b45309", "#475569", "#7c2d12"][r - 1] + '"/></linearGradient></defs><path d="M10 0h8l4 14-6 6zM30 0h-8l-4 14 6 6z" fill="' + ["#3b82f6", "#a855f7", "#14b8a6"][r - 1] + '"/><circle cx="20" cy="30" r="15" fill="url(#mg' + r + ')" stroke="rgba(255,255,255,.55)" stroke-width="1.5"/><circle cx="20" cy="30" r="10.5" fill="none" stroke="rgba(255,255,255,.35)"/><text x="20" y="35" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" style="paint-order:stroke" stroke="rgba(0,0,0,.25)" stroke-width="1.2">' + r + "</text></svg>",
  adRank = (k) => {
    const C = LCRIT.find((c) => c[0] == k) || LCRIT[0];
    return {
      C,
      rows: (AD.list || [])
        .filter((m) => adActive(m) && m.stats)
        .map((m) => ({ m, v: C[3](m.stats) }))
        .filter((x) => x.v != null)
        .sort((a, b) => b.v - a.v || adNum(b.m.stats.flamme) - adNum(a.m.stats.flamme)),
    };
  },
  adMe = (m) => (m.role == "admin" ? ' <em class="adme">Toi</em>' : "");
// podium compact de la vue d'ensemble
function adTop() {
  const { rows, C } = adRank("pts");
  if (!rows.length) return "";
  return (
    '<button class="c adc adtop" onclick="adTab(\'cls\')"><div class="adch"><b>Classement</b><small>' + icn("chev") + "</small></div><div class=\"adtp\">" +
    rows
      .slice(0, 3)
      .map((x, i) => '<span class="adtpi r' + (i + 1) + '"><span class="pda">' + adAv(x.m) + adMedal(i + 1) + "</span><b>" + esc(adFirst(x.m)) + "</b><small>" + esc(C[4](x.v)) + "</small></span>")
      .join("") +
    "</div></button>"
  );
}
// écran Classement : podium et liste
function adCls() {
  const k = AD.lc || "pts",
    { C, rows } = adRank(k),
    mx = Math.max(1, ...rows.map((x) => x.v)),
    open = (m) => ' onclick="adOpen(\'' + esc(m.user_id) + "')\"",
    pod = (x, r) =>
      !x
        ? '<div class="pdm e"></div>'
        : '<button class="pdm r' + r + '"' + open(x.m) + ">" + (r == 1 ? '<span class="crw">' + icn("crown") + "</span>" : "") + '<span class="pda">' + adAv(x.m) + adMedal(r) + "</span><b>" + esc(adFirst(x.m)) + adMe(x.m) + "</b><small>" + esc(C[4](x.v)) + '</small><span class="pdb"><i>' + r + "</i></span></button>",
    rest = rows.slice(3, AD.la ? 100 : 10);
  return (
    '<div class="c ldc"><div class="ldh"><button class="adbk2" onclick="adTab(\'vue\')" aria-label="Retour">' + icn("chev") + '</button><div style="flex:1"><b>Classement</b> ' +
    (k == "pts" ? '<details class="adi"><summary aria-label="Comment le score est calculé">i</summary><p>10 pts par journée bouclée, 5 par jour de flamme, 1 par QCM, 1 pour 2 cartes, 1 pour 5 min de travail.</p></details>' : "") +
    '<br><small class="m">' + rows.length + " classé" + (rows.length > 1 ? "s" : "") + (k == "moy" ? " · 10 QCM minimum" : "") + '</small></div><span class="lpv">' + icn("shield") + " Toi seul</span></div>" +
    '<div class="lcr">' + LCRIT.map((c) => '<button class="' + (c[0] == k ? "on" : "") + '" onclick="AD.lc=\'' + c[0] + "';adPaint()\">" + icn(c[2]) + c[1] + "</button>").join("") + "</div>" +
    (rows.length
      ? '<div class="pod">' + pod(rows[1], 2) + pod(rows[0], 1) + pod(rows[2], 3) + "</div>" +
        (rest.length
          ? '<div class="lead">' +
            rest.map((x, i) => '<button class="ldr"' + open(x.m) + '><span class="rk">' + (i + 4) + "</span>" + adAv(x.m, "sm") + '<span class="ldn"><b>' + esc(adName(x.m)) + adMe(x.m) + '</b><span class="ldbar"><i style="width:' + Math.round((x.v / mx) * 100) + '%"></i></span></span><span class="lst">' + esc(C[4](x.v)) + "</span></button>").join("") +
            "</div>"
          : "") +
        (rows.length > 10 ? '<button class="lnk" style="display:block;margin:8px auto 0" onclick="AD.la=!AD.la;adPaint()">' + (AD.la ? "Réduire" : "Tout le classement (" + rows.length + ")") + "</button>" : "")
      : '<p class="m">Personne n’a encore assez répondu pour ce classement.</p>') +
    "</div>"
  );
}
const adOpen = (uid) => {
  if (R.adm != uid) AD.xc = AD.xi = false;
  R.adm = uid;
  if (!R.at || R.at == "vue" || R.at == "cls") R.at = R.at == "cls" ? "cls" : "vue";
  adPaint();
  if (!adWide() || R.at != "mem") scrollTo(0, 0);
};
// ---------- liste des membres ----------
const AD_F = {
  tous: () => true,
  actifs: adActive,
  auj: (m) => adDays(m) == 0 || adOnline(m),
  relance: adRelance,
  fin: adSoon,
  termines: (m) => !adActive(m),
};
function adMembers() {
  const L = adMembers0(),
    n = (f) => L.filter(AD_F[f]).length,
    chips = [["tous", "Tous"], ["relance", "À relancer"], ["fin", "Fin proche"], ["termines", "Terminés"]];
  if (AD.f == "actifs" || AD.f == "auj") chips.splice(1, 0, [AD.f, AD.f == "actifs" ? "Actifs" : "Aujourd’hui"]);
  return (
    '<div class="adsr"><input type="search" id="adq" placeholder="Rechercher" aria-label="Rechercher un membre" value="' + esc(AD.q) + '" oninput="AD.q=this.value;$(\'adl\').innerHTML=adList()"></div>' +
    '<div class="adchips">' + chips.map((x) => '<button class="' + (AD.f == x[0] ? "on" : "") + '" onclick="AD.f=\'' + x[0] + "';adPaint()\">" + x[1] + " <i>" + n(x[0]) + "</i></button>").join("") + "</div>" +
    '<div id="adl" class="adl">' + adList() + "</div>"
  );
}
function adList() {
  const q = AD.q.toLowerCase(),
    l = adMembers0()
      .filter(AD_F[AD.f] || AD_F.tous)
      .filter((m) => !q || [m.prenom, m.nom, m.email, m.filiere, m.fac].join(" ").toLowerCase().includes(q))
      .sort((a, b) => (AD.f == "fin" ? new Date(a.expire) - new Date(b.expire) : (adSeen(b) || 0) - (adSeen(a) || 0)));
  return (
    l
      .map((m) => {
        const st = m.stats || {},
          s = adSt(m),
          d = adDays(m),
          on = adOnline(m),
          u = esc(m.user_id);
        return (
          '<div class="adr' + (R.adm == m.user_id ? " on" : "") + '" role="button" tabindex="0" onclick="adOpen(\'' + u + "')\" onkeydown=\"if(event.key==='Enter')adOpen('" + u + "')\">" +
          '<span class="adra">' + adAv(m) + (on ? '<i class="adod"></i>' : "") + "</span>" +
          '<span class="adrt"><b>' + esc(adName(m)) + '</b><small><span>' + esc(m.filiere || "") + (m.filiere ? " · " : "") + '</span><span class="' + s[0] + '">' + s[1] + "</span></small></span>" +
          (AD.f == "fin" && adSoon(m)
            ? '<button class="b adta" onclick="event.stopPropagation();adExt(\'' + u + "',720)\">+30 j</button>"
            : '<span class="adrs"><span class="adrf">' + icn("flame") + adNum(st.flamme) + '</span><small class="' + (on ? "ok" : d >= 3 && d < 999 ? "wn" : "") + '">' + (on ? "en ligne" : d == 0 ? "auj." : d < 999 ? d + " j" : "–") + "</small></span>") +
          "</div>"
        );
      })
      .join("") || '<p class="m adempty">Aucun membre.</p>'
  );
}
// ---------- fiche d'un membre ----------
function adMember(uid) {
  const m = (AD.list || []).find((x) => x.user_id === uid);
  if (!m) {
    R.adm = "";
    return adView();
  }
  const st = m.stats || {},
    s = adSt(m),
    adm = m.role == "admin",
    u = esc(uid),
    moy = st.moy == null ? null : adNum(st.moy),
    ch = adNum(st.chapitres),
    co = adNum(st.commences),
    sent = (PK.sent[uid] && PK.sent[uid].list) || [],
    back = R.at == "cls" ? ["adTab('cls')", "Classement"] : R.at == "mem" ? ["R.adm='';adPaint()", "Membres"] : ["R.adm='';adPaint()", "Retour"],
    tile = (n, l, cl) => '<div class="adst' + (cl ? " " + cl : "") + '"><b>' + n + "</b><small>" + l + "</small></div>",
    act = (ic, l, fn, on, cl) => '<button class="adact' + (on ? " on" : "") + (cl ? " " + cl : "") + '" onclick="' + fn + '"><span>' + icn(ic) + "</span><small>" + l + "</small></button>";
  if (!PK.sent[uid] && !adm && typeof pkLoadSent == "function") setTimeout(() => pkLoadSent(uid), 0);
  return (
    '<div class="adm2">' +
    '<button class="adback" onclick="' + back[0] + '">' + icn("chev") + " " + back[1] + "</button>" +
    '<div class="adid">' + (adMembers0().findIndex((x) => x.user_id == m.user_id) >= 0 ? '<span class="adno">N° ' + String(adMembers0().findIndex((x) => x.user_id == m.user_id) + 1).padStart(2, "0") + "</span>" : "") + adAv(m, "adbig") + '<div class="adidt"><h2>' + esc(adName(m)) + adMe(m) + "</h2><p>" + esc([m.filiere, m.fac].filter(Boolean).join(" · ") || m.email || "") + '</p><p class="adidm"><span class="adpill ' + s[0] + '">' + s[1] + "</span><span>" + adSeenTxt(m) + "</span></p></div></div>" +
    (m.bio ? '<p class="adbio">« ' + esc(m.bio) + " »</p>" : "") +
    (adm
      ? ""
      : '<div class="adacts">' +
        act("clock", "Prolonger", "adExtSheet('" + u + "')") +
        (m.atlas === undefined ? "" : act("atlas", "Atlas", "adDo('donner_atlas',{p_user:'" + u + "',p_ok:" + !m.atlas + "},'" + (m.atlas ? "Atlas retiré" : "Atlas activé") + "')", m.atlas)) +
        act("book", "Cours", "adPkSheet('" + u + "')") +
        act("more", "Plus", "adMore('" + u + "')") +
        "</div>") +
    '<div class="adsts">' +
    tile(icn("flame") + adNum(st.flamme), "flamme") +
    tile(adNum(st.qcm), "QCM") +
    tile(moy == null ? "–" : String(moy).replace(".", ","), "moyenne", moy == null ? "" : moy < 10 ? "ko" : moy < 13 ? "wn" : "ok") +
    tile(adNum(st.temps) < 60 ? adNum(st.temps) + " min" : Math.round(adNum(st.temps) / 60) + " h", "travail") +
    "</div>" +
    '<div class="c adc"><div class="adch"><b>Programme</b><small>' + co + "/" + ch + ' chapitres</small></div><span class="adbar"><i style="width:' + (ch ? Math.min(100, (co / ch) * 100) : 0) + '%"></i></span><p class="adgr">' + adNum(st.jours) + " journée" + (adNum(st.jours) > 1 ? "s" : "") + " bouclée" + (adNum(st.jours) > 1 ? "s" : "") + " · " + adNum(st.erreurs) + " erreur" + (adNum(st.erreurs) > 1 ? "s" : "") + " en attente</p></div>" +
    (typeof bdgStrip == "function" ? bdgStrip(st, m.atlas) : "") +
    '<div class="c adc adrows">' +
    (adm ? "" : '<details class="adx" ontoggle="AD.xc=this.open;if(this.open&&!PK.ct[\'' + u + "'])pkLoadContent('" + u + "')\"" + (AD.xc ? " open" : "") + '><summary>' + icn("book") + "<span>Ses cours</span>" + icn("chev") + '</summary><div class="adxb">' + (PK.ct[uid] ? pkContent(uid) : "") + "</div></details>") +
    (adm ? "" : '<button class="adxl" onclick="adPkSheet(\'' + u + "')\">" + icn("upload") + "<span>Cours envoyés</span><small>" + sent.length + "</small>" + icn("chev") + "</button>") +
    '<details class="adx" ontoggle="AD.xi=this.open"' + (AD.xi ? " open" : "") + "><summary>" + icn("user") + "<span>Infos</span>" + icn("chev") + '</summary><div class="adxb adinf">' +
    "<div><span>E-mail</span><b>" + esc(m.email || "–") + "</b></div>" +
    "<div><span>Membre depuis</span><b>" + (m.depuis ? new Date(m.depuis).toLocaleDateString("fr-FR") : "–") + "</b></div>" +
    "<div><span>Accès</span><b>" + (adm ? "Administrateur" : m.expire ? "jusqu’au " + new Date(m.expire).toLocaleDateString("fr-FR") : "illimité") + "</b></div>" +
    (m.taille_donnees != null ? "<div><span>Données</span><b>" + adSize(adNum(m.taille_donnees)) + " · " + adNum(m.nb_fichiers) + " fichier" + (adNum(m.nb_fichiers) > 1 ? "s" : "") + "</b></div>" : "") +
    (st.gel ? "<div><span>Gel de flamme</span><b>disponible</b></div>" : "") +
    "</div></details></div>" +
    (adm ? "" : '<textarea class="adnote" id="adn" maxlength="1000" placeholder="Note privée" aria-label="Note privée, visible par toi seul" onchange="adNote(\'' + u + "',this.value)\">" + esc(m.note || "") + "</textarea>") +
    "</div>"
  );
}
const adMail = (uid) => ((AD.list || []).find((x) => x.user_id === uid) || {}).email || "";
async function adDo(fn, args, msg) {
  const { error } = await SY.sb.rpc(fn, args);
  if (error) return toast(esc(syTr(error.message)));
  if (msg) toast(msg);
  adLoad();
}
function adConfirm(q, fn, args, msg, ok) {
  ask(q, () => adDo(fn, args, msg), ok);
}
async function adNote(uid, v) {
  const { error } = await SY.sb.rpc("admin_note", { p_user: uid, p_note: v });
  if (error) return toast(esc(syTr(error.message)));
  const m = AD.list.find((x) => x.user_id == uid);
  if (m) m.note = v;
  toast("Note enregistrée");
}
// prolonger : depuis la fin actuelle si l'accès court encore, sinon à partir de maintenant
// date de fin après prolongation (affichée sur chaque choix)
const adAfter = (m, h) => (h == null ? "sans fin" : "→ " + adDate((m.expire && new Date(m.expire) > Date.now() ? +new Date(m.expire) : Date.now()) + h * 3600e3));
// une action en un geste se défait pendant quelques secondes depuis la notification
function adUndoable(m) {
  AD.undo = { u: m.user_id, e: m.expire, t: Date.now() };
}
const adUndoBtn = ' <button class="tun" onclick="adUndo()">Annuler</button>';
async function adUndo() {
  const x = AD.undo;
  AD.undo = null;
  if (!x || Date.now() - x.t > 15000) return;
  const r = x.e == null ? await SY.sb.rpc("modifier_acces", { p_user: x.u, p_heures: null }) : new Date(x.e) > Date.now() ? await SY.sb.rpc("modifier_acces", { p_user: x.u, p_heures: Math.max(1, Math.round((new Date(x.e) - Date.now()) / 3600e3)) }) : await SY.sb.rpc("suspendre_membre", { p_user: x.u });
  toast(r.error ? esc(syTr(r.error.message)) : "Annulé");
  adLoad();
}
function adExt(uid, h) {
  const m = AD.list.find((x) => x.user_id == uid);
  if (!m) return;
  const lab = h == 720 ? "30 j" : h == 168 ? "7 j" : h == 8760 ? "1 an" : durLab(h);
  adShClose();
  adUndoable(m);
  if (m.expire && new Date(m.expire) > Date.now()) adDo("prolonger_acces", { p_user: uid, p_heures: h }, "Accès prolongé · " + lab + adUndoBtn);
  else adDo("modifier_acces", { p_user: uid, p_heures: h }, "Accès réactivé · " + lab + adUndoBtn);
}
function adSet(uid, h, msg) {
  const m = AD.list.find((x) => x.user_id == uid);
  adShClose();
  if (m) adUndoable(m);
  adDo("modifier_acces", { p_user: uid, p_heures: h }, msg + adUndoBtn);
}
// relance par e-mail : texte court prérempli, l'admin le relit dans son appli mail
function adWrite(uid, k) {
  const m = AD.list.find((x) => x.user_id == uid);
  if (!m || !m.email) return;
  const p = adFirst(m),
    nx = typeof bdgNext == "function" ? bdgNext(m.stats || {}, m.atlas) : null,
    body =
      k == "new"
        ? "Salut " + p + ", ton accès à MedRevise est prêt : https://medrevise.fr. Commence par l’Accueil, la séance du jour se lance en un geste."
        : "Salut " + p + ", ça fait quelques jours que je ne te vois pas sur MedRevise. " + (nx ? "Il te manque " + nx.left + " pour ton badge « " + nx.n + " »." : "Une séance de 15 minutes suffit pour reprendre.") + " https://medrevise.fr";
  location.href = "mailto:" + encodeURIComponent(m.email).replace(/%40/g, "@") + "?subject=" + encodeURIComponent("MedRevise") + "&body=" + encodeURIComponent(body);
}
function adDur(uid) {
  adShClose();
  const d = document.createElement("div");
  d.id = "md";
  d.innerHTML =
    '<div class="mb" role="dialog" aria-modal="true"><h3>Durée d’accès</h3><p class="m" style="font-weight:500">À partir de maintenant :</p>' +
    durPick("dmem", 720, 1) +
    '<p id="em" class="m" role="status"></p><div class="r2"><button class="big" style="background:var(--mut)" id="mn">Annuler</button><button class="big" id="my">Appliquer</button></div></div>';
  document.body.appendChild(d);
  $("mn").onclick = () => d.remove();
  $("my").onclick = async () => {
    const { error } = await SY.sb.rpc("modifier_acces", { p_user: uid, p_heures: durVal("dmem") });
    if (error) return ($("em").textContent = syTr(error.message));
    d.remove();
    toast("Durée d’accès modifiée");
    adLoad();
  };
}
function adReset(uid) {
  const em = adMail(uid);
  if (!em) return;
  adShClose();
  ask("Envoyer un lien de mot de passe à " + em + " ?", async () => {
    const { error } = await SY.sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + "/" });
    toast(error ? esc(syMailErr(error)) : "Lien envoyé");
  }, "Envoyer");
}
// ---------- feuilles (en bas d'écran) ----------
function adSheet(title, fn) {
  adShClose();
  AD.shf = fn;
  const o = document.createElement("div");
  o.id = "adsh";
  o.className = "netsh adsh";
  o.onclick = (ev) => ev.target === o && adShClose();
  o.innerHTML = '<div class="netb adsb" role="dialog" aria-modal="true" aria-label="' + esc(title.replace(/<[^>]+>/g, "")) + '"><div class="adshh"><b>' + title + '</b><button class="adx0" onclick="adShClose()" aria-label="Fermer">✕</button></div><div id="adshb">' + fn() + "</div></div>";
  document.body.appendChild(o);
}
function adShClose() {
  AD.shf = null;
  $("adsh")?.remove();
}
function adExtSheet(uid) {
  const m = AD.list.find((x) => x.user_id == uid);
  if (!m) return;
  const n = esc(adFirst(m)),
    o = (l, s, fn, cl) => '<button class="adopt' + (cl ? " " + cl : "") + '" onclick="' + fn + '"><b>' + l + "</b>" + (s ? "<small>" + s + "</small>" : "") + "</button>";
  adSheet("Prolonger · " + n, () =>
    '<p class="adshs">' + adSt(m)[1] + "</p>" +
    '<div class="adopts">' +
    o("+7 jours", adAfter(m, 168), "adExt('" + esc(uid) + "',168)") +
    o("+30 jours", adAfter(m, 720), "adExt('" + esc(uid) + "',720)") +
    o("Jusqu’au 31 août", "fin de l’année", "adSet('" + esc(uid) + "'," + adAout() + ",'Accès jusqu’au 31 août')") +
    o("+1 an", adAfter(m, 8760), "adExt('" + esc(uid) + "',8760)") +
    o("Illimité", "sans fin", "adSet('" + esc(uid) + "',null,'Accès illimité')") +
    o("Autre durée…", "", "adDur('" + esc(uid) + "')") +
    "</div>",
  );
}
function adPkSheet(uid) {
  const m = AD.list.find((x) => x.user_id == uid);
  if (!m) return;
  adSheet("Cours · " + esc(adFirst(m)), () => pkSend(uid));
}
function adMore(uid) {
  const m = AD.list.find((x) => x.user_id == uid);
  if (!m) return;
  const u = esc(uid),
    n = esc(adFirst(m)),
    o = (ic, l, fn, cl) => '<button class="admo' + (cl ? " " + cl : "") + '" onclick="' + fn + '">' + icn(ic) + "<span>" + l + "</span></button>";
  adSheet(esc(adName(m)), () =>
    '<div class="admos">' +
    o("pen", "Écrire un e-mail", "adShClose();adWrite('" + u + "','back')") +
    o("file", "Copier l’e-mail", "navigator.clipboard.writeText(adMail('" + u + "')).then(()=>toast('E-mail copié'));adShClose()") +
    o("shield", "Lien de mot de passe", "adReset('" + u + "')") +
    (adActive(m)
      ? o("pause", "Suspendre", "adShClose();adConfirm('Suspendre " + n + " ? Ses données restent.','suspendre_membre',{p_user:'" + u + "'},'Accès suspendu','Suspendre')", "ko")
      : o("play", "Réactiver 30 jours", "adExt('" + u + "',720)")) +
    o("x", "Retirer l’accès", "adShClose();adConfirm('Retirer l’accès de " + n + " ? Il lui faudra un nouveau code.','retirer_membre',{p_user:'" + u + "'},'Accès retiré','Retirer')", "ko") +
    "</div>",
  );
}
// ---------- inviter en trois gestes ----------
const AD_ACC = [
    ["1 mois", 720],
    ["Jusqu’au 31 août", "aout"],
    ["1 an", 8760],
    ["Illimité", null],
  ],
  AD_VAL = [
    ["24 h", 24],
    ["3 jours", 72],
    ["7 jours", 168],
    ["30 jours", 720],
  ];
function adInvite() {
  AD.ia = AD.ia === undefined ? 1 : AD.ia;
  AD.iv = AD.iv === undefined ? 2 : AD.iv;
  AD.ires = null;
  adSheet("Inviter", adInvBody);
}
function adInvBody() {
  if (AD.ires) {
    const c = esc(AD.ires.c);
    return (
      '<div class="adires"><small>Code' + (AD.ires.l ? " pour " + esc(AD.ires.l) : "") + '</small><b class="mono">' + c + "</b><p>" + AD.ires.acc + " · à utiliser sous " + AD.ires.val + "</p></div>" +
      '<button class="big" onclick="adShare(\'' + c + "')\">" + icn("upload") + " Partager</button>" +
      '<button class="b adcopy" onclick="adCopy(\'' + c + "')\">Copier le code</button>"
    );
  }
  const ch = (L, k) => L.map((x, i) => '<button class="' + (AD[k] == i ? "on" : "") + '" onclick="AD.' + k + "=" + i + ';$(\'adshb\').innerHTML=adInvBody()">' + x[0] + "</button>").join("");
  return (
    '<input type="text" id="dlab" class="adin" maxlength="60" placeholder="Pour qui ? (facultatif)" aria-label="Pour qui ? Visible par toi seul" value="' + esc(AD.il || "") + '" oninput="AD.il=this.value">' +
    '<div class="adlab">Accès</div><div class="adchips adchips2">' + ch(AD_ACC, "ia") + "</div>" +
    '<details class="adx adval"><summary><span>Code valable ' + AD_VAL[AD.iv][0] + "</span>" + icn("chev") + '</summary><div class="adchips adchips2">' + ch(AD_VAL, "iv") + "</div></details>" +
    '<button class="big" id="adgo" onclick="adCreate()">' + icn("upload") + " Créer et partager</button>" +
    '<p id="synew" class="m" role="status"></p>'
  );
}
const adMsg = (c) => "Ton invitation MedRevise : " + c + ". Inscris-toi ici : https://medrevise.fr/?invite=" + encodeURIComponent(c);
function adCopy(c) {
  navigator.clipboard.writeText(c).then(() => toast("Code copié")).catch(() => {});
}
async function adShare(c) {
  try {
    if (navigator.share) return await navigator.share({ title: "Invitation MedRevise", text: adMsg(c) });
  } catch (e) {
    if (e && e.name == "AbortError") return;
  }
  navigator.clipboard
    .writeText(adMsg(c))
    .then(() => toast("Invitation copiée"))
    .catch(() => {});
}
async function adCreate() {
  const a = AD_ACC[AD.ia],
    acc = a[1] == "aout" ? adAout() : a[1],
    h = AD_VAL[AD.iv][1],
    lab = (AD.il || "").trim(),
    b = $("adgo");
  if (b) b.disabled = true;
  const { data, error } = await SY.sb.rpc("creer_invitation", { p_heures: h, p_acces: acc, p_libelle: lab || null });
  if (error) {
    if (b) b.disabled = false;
    return ($("synew").textContent = syTr(error.message));
  }
  AD.ires = { c: String(data), l: lab, acc: a[0] == "Illimité" ? "Accès illimité" : "Accès " + a[0].replace(/^J/, "j"), val: AD_VAL[AD.iv][0] };
  AD.il = "";
  AD.fi = "actifs";
  adLoad();
  // on tente le partage tout de suite ; si le navigateur le refuse (geste perdu après l'appel serveur), le bouton Partager reste
  try {
    if (navigator.share) {
      await navigator.share({ title: "Invitation MedRevise", text: adMsg(AD.ires.c) });
      toast("Invitation partagée");
    }
  } catch (e) {}
}
// ---------- codes d'invitation ----------
function adCodes() {
  const I = AD.inv || [],
    n = (k) => I.filter((i) => invState(i) == k).length,
    l = I.filter((i) => invState(i) == AD.fi).sort((a, b) => new Date(b.cree || b.expire) - new Date(a.cree || a.expire)),
    chips = [["actifs", "En attente"], ["utilises", "Utilisés"], ["expires", "Expirés"]];
  if (AD.fi == "archives") chips.push(["archives", "Archivés"]);
  return (
    '<div class="adchips">' + chips.map((x) => '<button class="' + (AD.fi == x[0] ? "on" : "") + '" onclick="AD.fi=\'' + x[0] + "';adPaint()\">" + x[1] + " <i>" + n(x[0]) + "</i></button>").join("") + "</div>" +
    '<div class="c adc adcl">' +
    (l
      .map((i) => {
        const k = invState(i),
          c = esc(i.code),
          who = i.email ? (AD.list || []).find((m) => m.email == i.email) : null,
          acc = i.acces_heures == null ? "illimité" : durLab(i.acces_heures);
        return (
          '<div class="adcr"' + (who ? ' role="button" tabindex="0" onclick="R.at=\'mem\';adOpen(\'' + esc(who.user_id) + "')\"" : "") + '><span class="adcrt"><b class="mono">' + c + "</b>" + (i.libelle ? "<em>" + esc(i.libelle) + "</em>" : "") +
          "<small>" +
          (i.utilise_le ? "Utilisé par " + esc(who ? adFirst(who) : i.email || "un compte supprimé") + " · " + adDate(i.utilise_le) : "Accès " + acc + " · " + (k == "expires" || new Date(i.expire) < Date.now() ? "expiré " + adDate(i.expire) : "expire dans " + adShort(+new Date(i.expire)))) +
          "</small></span>" +
          (k == "actifs" ? '<button class="adic" onclick="adShare(\'' + c + "')\" aria-label=\"Partager le code\">" + icn("upload") + "</button>" : "") +
          '<button class="adic" onclick="event.stopPropagation();adCodeMore(\'' + c + "')\" aria-label=\"Plus d’actions\">" + icn("more") + "</button></div>"
        );
      })
      .join("") || '<p class="m adempty">Aucun code ici.</p>') +
    "</div>" +
    (AD.fi != "archives" && n("archives") ? '<button class="lnk adall" onclick="AD.fi=\'archives\';adPaint()">Archivés (' + n("archives") + ")</button>" : "")
  );
}
function adCodeMore(c) {
  const i = (AD.inv || []).find((x) => x.code == c);
  if (!i) return;
  const k = invState(i),
    o = (ic, l, fn, cl) => '<button class="admo' + (cl ? " " + cl : "") + '" onclick="adShClose();' + fn + '">' + icn(ic) + "<span>" + l + "</span></button>";
  adSheet('<span class="mono">' + esc(c) + "</span>", () =>
    '<div class="admos">' +
    o("file", "Copier le code", "adCopy('" + esc(c) + "')") +
    (k == "actifs"
      ? o("x", "Annuler le code", "adConfirm('Annuler ce code ? Il ne pourra plus être utilisé.','supprimer_invitation',{p_code:'" + esc(c) + "'},'Code annulé','Annuler le code')", "ko")
      : (k == "archives" ? o("file", "Désarchiver", "adDo('archiver_invitation',{p_code:'" + esc(c) + "',p_archive:false},'Code désarchivé')") : o("file", "Archiver", "adDo('archiver_invitation',{p_code:'" + esc(c) + "',p_archive:true},'Code archivé')")) +
        o("x", "Supprimer de la liste", "adConfirm('Supprimer ce code de la liste ? L’accès du membre n’est pas modifié.','supprimer_invitation',{p_code:'" + esc(c) + "'},'Code supprimé','Supprimer')", "ko")) +
    "</div>",
  );
}
// la largeur change (rotation, fenêtre) : la vue membres passe de liste+fiche à fiche seule
addEventListener("resize", () => {
  if ($("adm") && R.adm && R.at == "mem") adPaint();
});
addEventListener("keydown", (e) => {
  if (e.key == "Escape" && $("adsh")) adShClose();
});
