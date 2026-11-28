// ================= Hors connexion : voyant, panneau d'état, tout télécharger =================
function netPaint() {
  const off = !navigator.onLine;
  document.documentElement.classList.toggle("offl", off);
  let e = $("netpill");
  if (off) {
    if (!e) {
      e = document.createElement("button");
      e.id = "netpill";
      e.className = "netpill";
      e.onclick = () => netSheet();
      document.body.appendChild(e);
    }
    e.innerHTML = '<i></i><b>Hors connexion</b><span>tes révisions restent disponibles</span>';
  } else if (e) e.remove();
}
addEventListener("online", () => {
  netPaint();
  toast("De retour en ligne ✓ synchronisation en cours");
});
addEventListener("offline", () => {
  netPaint();
  toast("Connexion perdue : tu peux continuer à réviser, tout sera synchronisé au retour.");
});
setTimeout(netPaint, 800);
async function netSheet() {
  let o = $("netsh");
  if (!o) {
    o = document.createElement("div");
    o.id = "netsh";
    o.className = "netsh";
    o.onclick = (ev) => ev.target === o && o.remove();
    document.body.appendChild(o);
  }
  o.innerHTML = '<div class="netb"><p class="m">Vérification…</p></div>';
  let ch = 0,
    chT = 0,
    at = 0,
    atT = 0;
  try {
    if (typeof offKeys == "function") await offKeys(true);
    const chs = S.chap.filter((c) => typeof offItems == "function" && offItems(c.id).length);
    chT = chs.length;
    ch = chs.filter((c) => offState(c.id) == "ok").length;
  } catch (e) {}
  try {
    if (typeof atlasOffState == "function" && typeof ATL == "object" && ATL.models) {
      const st = await atlasOffState();
      const ms = ATL.models.filter((m) => !ATL.files || atlasHas(m.id));
      atT = ms.length;
      at = ms.filter((m) => st[m.id]).length;
    }
  } catch (e) {}
  const row = (ic, col, t, a, b, sub) =>
    '<div class="netr" style="--k:' + col + '"><span>' + icn(ic) + "</span><div><b>" + t + "</b><small>" + sub + '</small><i><em style="width:' + (b ? Math.round((a / b) * 100) : 100) + '%"></em></i></div><strong>' + (b ? a + "/" + b : "✓") + "</strong></div>";
  const on = navigator.onLine;
  o.innerHTML =
    '<div class="netb"><div class="neth"><span class="netd' + (on ? " on" : "") + '"></span><div><b>' + (on ? "En ligne" : "Hors connexion") + "</b><small>" + (on ? "Tes progrès se synchronisent automatiquement." : "Tout ce que tu fais est gardé sur l’appareil et sera synchronisé au retour.") + '</small></div><button class="netx" onclick="$(\'netsh\').remove()" aria-label="Fermer">✕</button></div>' +
    row("check", "#30d158", "L’application", 1, 0, "QCM, flashcards, planning, profil : toujours disponibles") +
    row("book", "#0a84ff", "Livrets et PDF", ch, chT, "chapitres enregistrés sur cet appareil") +
    row("atlas", "#30b0c7", "Atlas 3D", at, atT, "atlas enregistrés sur cet appareil") +
    '<button class="big" ' + (on ? "" : "disabled ") + 'onclick="netAll()">' + icn("upload") + " Tout rendre disponible hors connexion</button>" +
    '<p class="m" style="font-size:12.5px;margin:8px 2px 0">Les atlas sont lourds (jusqu’à 20 Mo chacun) : mieux vaut le faire en Wi-Fi.</p></div>';
}
async function netAll() {
  if (!navigator.onLine) return toast("Pas de connexion pour l’instant.");
  toast("Téléchargement des livrets…", 1);
  try {
    if (typeof offAll == "function") await offAll();
  } catch (e) {}
  try {
    if (typeof atlasOffAll == "function") await atlasOffAll(true);
  } catch (e) {}
  toast("Tout est disponible hors connexion ✓");
  if ($("netsh")) netSheet();
}
