// ===== Remettre sa progression à zéro, sans toucher aux cours, QCM, cartes ni réglages =====
function progResetDlg() {
  const d = document.createElement("div");
  d.id = "md";
  d.innerHTML =
    '<div class="mb" role="dialog" aria-modal="true"><h3>Remettre ma progression à zéro</h3>' +
    '<p class="m" style="font-weight:500">Efface tes réponses aux QCM, tes révisions de flashcards, le carnet d’erreurs, la flamme, le temps de travail, les statistiques, les badges et le niveau, et remet tous les chapitres à « pas commencé » dans le planning.</p>' +
    '<p class="m"><b>Tu gardes</b> tes UE, chapitres, livrets, PDF, QCM, flashcards, notes, glossaire, profil et réglages.</p>' +
    '<p class="m" style="color:#ff453a;font-weight:600">C’est définitif, sur tous tes appareils.</p>' +
    '<button class="big ko2" id="pr1">Remettre à zéro</button><button class="big" style="background:var(--mut)" id="pr0">Annuler</button></div>';
  document.body.appendChild(d);
  $("pr0").onclick = () => d.remove();
  $("pr1").onclick = () => {
    d.remove();
    progReset();
  };
}
function progReset() {
  // statistiques, séances, flamme
  Object.assign(S, { hist: [], days: [], se: 0, seb: 0, s15: 0, s15b: 0, ms: {}, fc: 0, err: [], jm: {}, cs: {}, tm: {}, act: {}, ec: {}, fsq: [], cf: {}, er: {}, rc: {}, atq: {}, glod: [] });
  if (S.gel) S.gel.used = [];
  ["dd", "lc", "lcs", "bdg", "lvlv", "hlog"].forEach((k) => delete S[k]);
  // état de révision de chaque carte et de chaque QCM
  S.cards.forEach((c) => ["due", "fs", "box", "lap"].forEach((k) => delete c[k]));
  S.qcm.forEach((q) => delete q.due);
  R = {};
  save();
  go("home");
  toast("Progression remise à zéro. Tes cours sont intacts.");
}
