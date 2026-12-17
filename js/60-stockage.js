// ================= Stockage : PDF des packs partagés au lieu d'être recopiés =================
// Avant : quand un membre acceptait un pack, chaque PDF était recopié dans son propre dossier « fichiers »,
// donc stocké une fois par membre (c'est ce qui a fait dépasser le quota Supabase).
// Maintenant : le membre garde le PDF sur son appareil et, s'il lui manque, le relit dans le dossier de
// l'administrateur (règle « fichiers pack lecture » de supabase.sql, étendue aux packs acceptés).
// Un fichier utilisé par un pack accepté n'est jamais effacé du dossier de l'administrateur.
// L'administrateur peut supprimer les anciennes copies (Administration → Libérer de l'espace).

// nom de fichier (comme dans le stockage) → dossier de l'expéditeur, pour les packs reçus et acceptés
const SPK = { from: {}, used: new Set(), t: 0 };
try {
  Object.assign(SPK.from, JSON.parse(localStorage.getItem("mr_pkfrom") || "{}"));
} catch (e) {}
const spkName = (id) => String(id).replace(/[^a-zA-Z0-9_-]/g, "_");

// liste des packs acceptés : reçus (membre) et envoyés (administrateur) ; rafraîchie au plus toutes les 10 min
async function spkLoad(force) {
  if (!SY.sb || !SY.user || (!force && Date.now() - SPK.t < 600e3)) return;
  const r = await SY.sb.from("packs").select("de,pour,fichiers").eq("statut", "accepte");
  if (r.error) return;
  SPK.t = Date.now();
  const from = {},
    used = new Set();
  (r.data || []).forEach((p) => {
    if (p.pour === SY.user.id) (p.fichiers || []).forEach((f) => (from[f] = p.de));
    if (p.de === SY.user.id) (p.fichiers || []).forEach((f) => used.add(f));
  });
  SPK.from = from;
  SPK.used = used;
  try {
    localStorage.setItem("mr_pkfrom", JSON.stringify(from));
  } catch (e) {}
}
// un fichier reçu par pack : il n'a pas à être recopié dans le compte du membre
const spkShared = (id) => !!SPK.from[spkName(id)];

// lecture : sa propre copie d'abord (PDF remplacé par le membre), sinon celle de l'expéditeur du pack
if (typeof cloudGet == "function") {
  const _cg = cloudGet;
  cloudGet = async function (id) {
    const own = await _cg(id);
    if (own != null || !SY.sb || !SY.user || !navigator.onLine) return own;
    await spkLoad().catch(() => {});
    const de = SPK.from[spkName(id)];
    if (!de) return null;
    try {
      const { data, error } = await SY.sb.storage.from("fichiers").download(de + "/" + spkName(id));
      if (error || !data) return null;
      return /^im:/.test(id) ? await data.text() : await data.arrayBuffer();
    } catch (e) {
      return null;
    }
  };
}

// envoi et suppression : on ne recopie pas un fichier de pack, on n'efface pas un fichier encore partagé
if (typeof syFiles == "function") {
  const _sf = syFiles;
  syFiles = async function () {
    await spkLoad().catch(() => {});
    const m = syMeta();
    // fichier reçu par pack et jamais remplacé ici : rien à envoyer
    m.pf = (m.pf || []).filter((id) => !(spkShared(id) && !(SPK.mine || {})[id]));
    // fichier de l'administrateur encore utilisé par un pack accepté : il reste dans le stockage
    m.pd = (m.pd || []).filter((id) => !SPK.used.has(spkName(id)));
    syMetaSave();
    return _sf.apply(this, arguments);
  };
}

// « Remplacer le PDF » sur un livret reçu par pack : cette fois c'est bien sa copie à lui, elle part dans son compte
SPK.mine = {};
try {
  Object.assign(SPK.mine, JSON.parse(localStorage.getItem("mr_pkmine") || "{}"));
} catch (e) {}
if (typeof addPdf == "function") {
  const _ap = addPdf;
  addPdf = function (inp, id) {
    if (spkShared(id)) {
      SPK.mine[id] = 1;
      try {
        localStorage.setItem("mr_pkmine", JSON.stringify(SPK.mine));
      } catch (e) {}
    }
    return _ap.apply(this, arguments);
  };
}

// acceptation d'un pack : voir pkAccept (28-packs.js), qui garde les fichiers sur l'appareil seulement ;
// on recharge ensuite la liste des packs pour savoir où relire ces fichiers
if (typeof pkAccept == "function") {
  const _pa = pkAccept;
  pkAccept = async function () {
    const out = await _pa.apply(this, arguments);
    await spkLoad(true).catch(() => {});
    return out;
  };
}

// ---------- administrateur : supprimer les anciennes copies des membres ----------
async function spkClean() {
  if (!SY.sb || !SY.user || SY.role != "admin") return;
  const btn = $("spkb");
  if (btn) (btn.disabled = true), (btn.textContent = "Recherche des copies…");
  try {
    const r = await SY.sb.from("packs").select("pour,fichiers").eq("de", SY.user.id).eq("statut", "accepte");
    if (r.error) throw r.error;
    const st = SY.sb.storage.from("fichiers"),
      listAll = async (dir) => {
        let out = [];
        for (let off = 0; off < 5000; off += 100) {
          const { data, error } = await st.list(dir, { limit: 100, offset: off });
          if (error) throw error;
          out = out.concat(data || []);
          if (!data || data.length < 100) break;
        }
        return out;
      },
      mine = new Map((await listAll(SY.user.id)).map((f) => [f.name, f])),
      by = {};
    (r.data || []).forEach((p) => (by[p.pour] = new Set([...(by[p.pour] || []), ...(p.fichiers || [])])));
    let n = 0,
      size = 0;
    for (const uid in by) {
      const theirs = await listAll(uid),
        // seulement les copies d'un fichier du pack dont l'original est bien dans le dossier de l'administrateur, à la même taille
        del = theirs.filter((f) => by[uid].has(f.name) && mine.has(f.name) && (f.metadata || {}).size === (mine.get(f.name).metadata || {}).size);
      for (let i = 0; i < del.length; i += 50) {
        const part = del.slice(i, i + 50),
          { error } = await st.remove(part.map((f) => uid + "/" + f.name));
        if (error) throw error;
        n += part.length;
        size += part.reduce((a, f) => a + ((f.metadata || {}).size || 0), 0);
      }
    }
    toast(n ? n + " copie" + (n > 1 ? "s" : "") + " supprimée" + (n > 1 ? "s" : "") + " · " + fsz(size) + " libérés" : "Aucune copie à supprimer");
  } catch (e) {
    toast("Nettoyage impossible : " + (/policy|security|permission|row-level/i.test(e.message || "") ? "exécute d’abord le nouveau supabase.sql dans Supabase" : e.message || e));
  }
  if (btn) (btn.disabled = false), (btn.textContent = "Libérer de l’espace");
}
// carte dans l'accueil de l'Administration
if (typeof adHome == "function") {
  const _ah = adHome;
  adHome = function () {
    return (
      _ah.apply(this, arguments) +
      '<div class="c adc"><div class="adch"><b>Stockage</b></div><p class="m" style="margin:.2em 0 .8em">Les PDF des packs acceptés sont lus dans ton dossier : les anciennes copies chez les membres ne servent plus. Les originaux restent chez toi.</p>' +
      '<button class="b" id="spkb" onclick="spkClean()">Libérer de l’espace</button></div>'
    );
  };
}
