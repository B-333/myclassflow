// Thème Noël du site : du 1er décembre au 6 janvier inclus, à l'heure de Paris, chaque
// année, sans redéploiement (le site est statique : la bascule se fait dans le navigateur).
// Hors période, rien n'est chargé en plus de ce fichier.
// Aperçu hors période : ?noel=1 (allume) ou ?noel=0 (éteint), retenu pour l'onglet.

const CASTOR = /\/assets\/img\/castors\/(professeur|direction|eleve)\.svg(?:[?#].*)?$/;

/** Mois (1-12) et jour du mois à Paris pour un instant donné. */
function jourParis(date) {
  const parties = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", month: "numeric", day: "numeric" }).formatToParts(date);
  const val = (type) => Number(parties.find((p) => p.type === type).value);
  return { mois: val("month"), jour: val("day") };
}

/** Vrai du 1er décembre au 6 janvier inclus (heure de Paris). Faux si Intl est en panne. */
export function estPeriodeNoel(date = new Date()) {
  try {
    const { mois, jour } = jourParis(date);
    return mois === 12 || (mois === 1 && jour <= 6);
  } catch (e) { return false; }
}

/** ?noel=1 → true, ?noel=0 → false, sinon null. */
export function forcage(recherche = "") {
  const v = new URLSearchParams(recherche).get("noel");
  return v === "1" ? true : v === "0" ? false : null;
}

/** Forçage de l'adresse, puis celui retenu pour l'onglet ("1"/"0"), puis la date. */
export function actif({ date = new Date(), recherche = "", memoire = null } = {}) {
  const f = forcage(recherche);
  if (f !== null) return f;
  if (memoire === "1" || memoire === "0") return memoire === "1";
  return estPeriodeNoel(date);
}

/** Image Noël d'un castor (WebP, 96 px pour les petits affichages, 480 px sinon), ou null. */
export function imageNoel(src, largeur) {
  const m = String(src).match(CASTOR);
  return m ? `/assets/img/castors/noel/${m[1]}-${Number(largeur) > 48 ? 480 : 96}.webp` : null;
}

function memoireOnglet(valeur) {
  try {
    if (valeur !== undefined) sessionStorage.setItem("noel", valeur);
    return sessionStorage.getItem("noel");
  } catch (e) { return null; }
}

function appliquer() {
  const f = forcage(location.search);
  if (f !== null) memoireOnglet(f ? "1" : "0");
  if (!actif({ recherche: location.search, memoire: memoireOnglet() })) return;

  const racine = document.documentElement;
  racine.classList.add("noel");
  const feuille = document.createElement("link");
  feuille.rel = "stylesheet";
  feuille.href = "/assets/css/noel.css";
  document.head.append(feuille);

  for (const img of document.querySelectorAll("img.castor")) {
    const src = imageNoel(img.getAttribute("src"), img.getAttribute("width"));
    if (src) img.src = src;
  }

  // Neige discrète, seulement si l'utilisateur n'a pas demandé moins d'animations.
  if (typeof matchMedia === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const neige = document.createElement("div");
    neige.className = "neige";
    neige.setAttribute("aria-hidden", "true");
    document.body.append(neige);
  }
}

if (typeof document !== "undefined") appliquer();
