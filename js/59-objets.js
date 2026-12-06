// ===== Objets dessinés : chaque tuile de chiffre porte un objet à elle, sur une couleur vive =====
// obT(objet, couleur, valeur, libellé) → tuile ; les objets sont blancs/crème, l'accent (classe .oa) suit la tuile.
const OB = {
  // étagère pleine
  books: '<rect x="6" y="52" width="52" height="5" rx="2" fill="#7a4a2a"/><rect x="9" y="16" width="9" height="36" rx="2" fill="#fff"/><rect x="9" y="22" width="9" height="3" class="oa"/><rect x="20" y="10" width="10" height="42" rx="2" fill="#fbf3dc"/><rect x="20" y="40" width="10" height="3" class="oa"/><rect x="32" y="20" width="8" height="32" rx="2" fill="#fff"/><rect x="42" y="14" width="11" height="38" rx="2" fill="#fbf3dc" transform="rotate(8 47 52)"/><rect x="42" y="22" width="11" height="3" class="oa" transform="rotate(8 47 52)"/>',
  // cible et flèches
  target: '<circle cx="30" cy="34" r="24" fill="#fff"/><circle cx="30" cy="34" r="17" class="oa"/><circle cx="30" cy="34" r="10" fill="#fff"/><circle cx="30" cy="34" r="4" class="oa"/><path d="M33 31l22-20M27 37l-1 0M38 40l19-6M24 26l8-18" stroke="#3a2a1a" stroke-width="2.200" stroke-linecap="round"/><path d="M52 9l6-1-1 6zM55 31l6 3-6 2zM29 6l4-4 1 6z" fill="#e5352b"/>',
  // pile de copies
  copies: '<rect x="12" y="16" width="40" height="44" rx="3" fill="#e8e2d2" transform="rotate(-8 32 38)"/><rect x="12" y="12" width="40" height="44" rx="3" fill="#f3eee0" transform="rotate(4 32 34)"/><rect x="12" y="8" width="40" height="46" rx="3" fill="#fbf8f0"/><path d="M18 8v46" stroke="rgba(229,72,77,.6)" stroke-width="1.300"/><path d="M22 18h24M22 25h24M22 32h24M22 39h16" stroke="rgba(10,132,255,.25)" stroke-width="1.600"/>',
  // balance de Roberval
  balance: '<rect x="18" y="52" width="28" height="6" rx="2" fill="#fff"/><rect x="30" y="20" width="4" height="33" fill="#fff"/><path d="M8 22h48" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><circle cx="32" cy="20" r="4" class="oa"/><path d="M8 22l-6 14h14zM56 22l-6 14h14z" fill="#fff" opacity=".9"/><path d="M1 36h16a8 4 0 0 1-16 0zM47 36h16a8 4 0 0 1-16 0z" class="oa"/>',
  // compteur mécanique à rouleaux
  counter: '<rect x="4" y="16" width="56" height="32" rx="7" fill="#fff"/><g class="oa"><rect x="9" y="21" width="10" height="22" rx="2.500"/><rect x="21" y="21" width="10" height="22" rx="2.500"/><rect x="33" y="21" width="10" height="22" rx="2.500"/><rect x="45" y="21" width="10" height="22" rx="2.500"/></g><path d="M9 32h46" stroke="rgba(255,255,255,.35)" stroke-width="1"/><g fill="#fff" font-family="Inter, system-ui, sans-serif" font-weight="800" font-size="13" text-anchor="middle"><text x="14" y="37">0</text><text x="26" y="37">4</text><text x="38" y="37">2</text><text x="50" y="37">7</text></g>',
  // tachymètre
  gauge: '<path d="M6 44a26 26 0 0 1 52 0z" fill="#fff"/><path d="M12 44a20 20 0 0 1 8.200-16.200" stroke="#ff453a" stroke-width="5" fill="none"/><path d="M21.800 26.600a20 20 0 0 1 20.400 0" stroke="#ff9f0a" stroke-width="5" fill="none"/><path d="M43.800 27.800A20 20 0 0 1 52 44" stroke="#30b955" stroke-width="5" fill="none"/><path d="M32 44l13-13" stroke="#1d1d1f" stroke-width="3" stroke-linecap="round" class="obnd"/><circle cx="32" cy="44" r="4.500" fill="#1d1d1f"/>',
  // fichier à tiroir
  drawer: '<rect x="6" y="20" width="52" height="36" rx="5" fill="#fff"/><path d="M14 20V12h8v8M24 20V9h8v11M34 20v-7h8v7M44 20v-9h8v9" fill="#fbf3dc" stroke="#d9cfb4" stroke-width="1"/><rect x="24" y="9" width="8" height="4" class="oa"/><rect x="22" y="32" width="20" height="8" rx="4" class="oa"/>',
  // montre à gousset
  watch: '<circle cx="32" cy="9" r="4" fill="none" stroke="#fff" stroke-width="3"/><rect x="29" y="11" width="6" height="6" rx="1.500" fill="#fff"/><circle cx="32" cy="38" r="22" fill="#fff"/><circle cx="32" cy="38" r="17.500" fill="none" class="oas" stroke-width="2"/><path d="M32 25v3M32 48v3M19 38h3M42 38h3" stroke="#1d1d1f" stroke-width="2" stroke-linecap="round"/><path d="M32 38V29M32 38l7 4" stroke="#1d1d1f" stroke-width="2.600" stroke-linecap="round" class="obnd"/>',
  // bougie (série)
  candle: '<path d="M32 4c4 6 7 9 7 14a7 7 0 0 1-14 0c0-5 3-8 7-14z" fill="#ffd60a"/><path d="M32 11c2 3 3.500 5 3.500 7.500a3.500 3.500 0 0 1-7 0c0-2.500 1.500-4.500 3.500-7.500z" fill="#ff9f0a"/><rect x="31" y="24" width="2" height="5" fill="#3a2a1a"/><rect x="22" y="29" width="20" height="28" rx="3" fill="#fff"/><path d="M22 34c4 0 4 5 8 5s4-4 12-4" fill="none" stroke="#f1ead8" stroke-width="3"/><rect x="16" y="56" width="32" height="5" rx="2.500" class="oa"/>',
  // stylo rouge débouché
  pen: '<g transform="rotate(35 32 32)"><rect x="27" y="4" width="10" height="44" rx="3" fill="#e5352b"/><rect x="27" y="4" width="10" height="9" rx="3" fill="#b3261e"/><rect x="36" y="8" width="3" height="16" rx="1.500" fill="#fff"/><path d="M27 48h10l-5 11z" fill="#fff"/><path d="M30.500 55h3l-1.500 4z" fill="#e5352b"/></g><path d="M8 56c6-3 10 3 16 0" stroke="#fff" stroke-width="2.400" fill="none" stroke-linecap="round"/>',
  // iceberg (faux sûrs)
  iceberg: '<path d="M2 34h60" stroke="rgba(255,255,255,.6)" stroke-width="2"/><path d="M22 34l8-20 6 9 5-5 7 16z" fill="#fff"/><path d="M14 34h40l-6 18-14 8-14-8z" fill="rgba(255,255,255,.45)"/><path d="M4 30c4-2 6 2 10 0M48 30c4-2 6 2 10 0" stroke="rgba(255,255,255,.7)" stroke-width="1.800" fill="none" stroke-linecap="round"/>',
  // carte cornée
  cardfold: '<path d="M10 12h34l12 12v32a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V15a3 3 0 0 1 3-3z" fill="#fff" transform="rotate(-6 32 36)"/><path d="M44 12v9a3 3 0 0 0 3 3h9z" fill="#d8d2c4" transform="rotate(-6 32 36)"/><path d="M15 34h26M15 41h30M15 48h18" stroke="rgba(10,132,255,.25)" stroke-width="1.800" transform="rotate(-6 32 36)"/><path d="M40 44l8 8M48 44l-8 8" class="oas" stroke-width="3" stroke-linecap="round" transform="rotate(-6 32 36)"/>',
  // ticket de séance
  ticket: '<path d="M6 18h52v8a6 6 0 0 0 0 12v8H6v-8a6 6 0 0 0 0-12z" fill="#fff" transform="rotate(-8 32 32)"/><path d="M42 20v24" stroke="#d9d4c6" stroke-width="2" stroke-dasharray="3 3" transform="rotate(-8 32 32)"/><path d="M20 26v12l10-6z" class="oa" transform="rotate(-8 32 32)"/>',
  // calendrier coché
  calcheck: '<rect x="8" y="12" width="48" height="46" rx="7" fill="#fff"/><path d="M8 19a7 7 0 0 1 7-7h34a7 7 0 0 1 7 7v7H8z" class="oa"/><path d="M20 7v10M44 7v10" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M21 41l7 7 15-15" stroke="#30b955" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  // paquet de cartes
  cards: '<rect x="10" y="14" width="34" height="44" rx="5" fill="#f1ead8" transform="rotate(-12 27 36)"/><rect x="16" y="10" width="34" height="44" rx="5" fill="#fbf8f0" transform="rotate(-2 33 32)"/><rect x="22" y="8" width="34" height="44" rx="5" fill="#fff" transform="rotate(9 39 30)"/><path d="M30 22h18M30 29h18M30 36h12" class="oas" stroke-width="2.400" stroke-linecap="round" transform="rotate(9 39 30)"/>',
  // chronomètre
  stopwatch: '<rect x="28" y="3" width="8" height="6" rx="2" fill="#fff"/><path d="M48 13l4-4" stroke="#fff" stroke-width="3.400" stroke-linecap="round"/><circle cx="32" cy="36" r="23" fill="#fff"/><path d="M32 36V18a18 18 0 1 1-12.700 5.300" class="oa"/><circle cx="32" cy="36" r="3" fill="#1d1d1f"/>',
  // copie barrée de rouge (à retravailler)
  redo: '<rect x="12" y="6" width="40" height="52" rx="3" fill="#fbf8f0" transform="rotate(-5 32 32)"/><path d="M19 18h26M19 26h26M19 34h26M19 42h16" stroke="rgba(10,132,255,.25)" stroke-width="1.600" transform="rotate(-5 32 32)"/><path d="M38 38l14 14M52 38L38 52" stroke="#e5352b" stroke-width="4.400" stroke-linecap="round"/>',
  // livre ouvert, un signet
  openbook: '<path d="M32 16c-8-5-18-6-28-4v38c10-2 20-1 28 4z" fill="#fff"/><path d="M32 16c8-5 18-6 28-4v38c-10-2-20-1-28 4z" fill="#fbf3dc"/><path d="M32 16v38" stroke="#d9cfb4" stroke-width="1.500"/><path d="M10 22c6-1 12-.5 17 1.500M10 29c6-1 12-.5 17 1.500M10 36c6-1 12-.5 17 1.500M37 23.500c5-2 11-2.500 17-1.500M37 30.500c5-2 11-2.500 17-1.500M37 37.500c5-2 11-2.500 17-1.500" stroke="rgba(10,132,255,.25)" stroke-width="1.600" fill="none"/><path d="M44 8h8v20l-4-3-4 3z" class="oa"/>',
  // pointeuse (présents aujourd'hui)
  clock: '<rect x="10" y="6" width="44" height="52" rx="8" fill="#fff"/><circle cx="32" cy="24" r="12" fill="none" class="oas" stroke-width="3"/><path d="M32 17v7l5 3" stroke="#1d1d1f" stroke-width="2.600" stroke-linecap="round" fill="none"/><rect x="18" y="42" width="28" height="8" rx="2" fill="#efe8d6"/><rect x="22" y="38" width="20" height="16" rx="1.500" fill="#fbf3dc" stroke="#d9cfb4" stroke-width="1" transform="rotate(-4 32 46)"/>',
  // trois silhouettes (membres)
  people: '<circle cx="18" cy="24" r="7" fill="#fbf3dc"/><path d="M5 52c0-9 6-15 13-15s13 6 13 15z" fill="#fbf3dc"/><circle cx="46" cy="24" r="7" fill="#fbf3dc"/><path d="M33 52c0-9 6-15 13-15s13 6 13 15z" fill="#fbf3dc"/><circle cx="32" cy="20" r="9" fill="#fff"/><path d="M15 56c0-11 8-18 17-18s17 7 17 18z" fill="#fff"/><path d="M27 38l5 7 5-7" class="oa"/>',
  // cloche (relances)
  bell: '<path d="M32 6a4 4 0 0 1 4 4v1.500c8 2 13 9 13 18v10l5 7H10l5-7v-10c0-9 5-16 13-18V10a4 4 0 0 1 4-4z" fill="#fff"/><circle cx="32" cy="52" r="6" class="oa"/><path d="M52 14c3 3 5 7 5 12M12 14c-3 3-5 7-5 12" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>',
  // post-it épinglé (à faire)
  postit: '<path d="M10 12h44v34l-12 12H10z" fill="#fff59d" transform="rotate(-5 32 34)"/><path d="M42 58V48a2 2 0 0 1 2-2h10z" fill="#e8d96a" transform="rotate(-5 32 34)"/><path d="M17 26h28M17 33h28M17 40h18" stroke="rgba(0,0,0,.18)" stroke-width="2" transform="rotate(-5 32 34)"/><circle cx="32" cy="12" r="5" class="oa"/>',
  // ticket d'invitation perforé
  invite: '<path d="M4 20h56v7a5 5 0 0 0 0 10v7H4v-7a5 5 0 0 0 0-10z" fill="#fff" transform="rotate(-10 32 32)"/><path d="M20 22v20" stroke="#d9d4c6" stroke-width="2" stroke-dasharray="2 3" transform="rotate(-10 32 32)"/><path d="M30 28h20M30 34h14" class="oas" stroke-width="3" stroke-linecap="round" transform="rotate(-10 32 32)"/>',
  // bulle de question
  qbubble: '<path d="M10 10h44a6 6 0 0 1 6 6v26a6 6 0 0 1-6 6H30l-12 10v-10h-8a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" fill="#fff"/><path d="M26 23a6 6 0 1 1 9 5.200c-2 1.200-3 2.300-3 4.800" stroke-width="4" stroke-linecap="round" fill="none" class="oas"/><circle cx="32" cy="39" r="2.600" class="oa"/>',
};
// couleur claire (jaune, citron…) : le texte posé dessus doit être sombre
function ueLight(c) {
  const h = String(c || "").replace("#", "");
  if (h.length < 6) return false;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.55;
}
function obSvg(o, v) {
  let g = OB[o] || "";
  // le compteur affiche les quatre derniers chiffres de la vraie valeur
  if (o == "counter" && v != null) {
    const d = String(v).replace(/\D/g, "").slice(-4).padStart(4, "0");
    g = g.replace(/<text x="(\d+)" y="37">\d<\/text>/g, (m0, x) => '<text x="' + x + '" y="37">' + d[[14, 26, 38, 50].indexOf(+x)] + "</text>");
  }
  return '<span class="obo" aria-hidden="true"><svg viewBox="0 0 64 64">' + g + "</svg></span>";
}
