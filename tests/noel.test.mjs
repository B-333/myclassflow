import { test } from "node:test";
import assert from "node:assert/strict";
import { estPeriodeNoel, forcage, imageNoel, actif } from "../assets/js/noel.js";

// Instants donnés en UTC : la règle se lit à l'heure de Paris.
const t = (iso) => new Date(iso);

test("période : du 1er décembre au 6 janvier inclus, chaque année", () => {
  assert.equal(estPeriodeNoel(t("2026-12-01T12:00:00Z")), true);
  assert.equal(estPeriodeNoel(t("2026-12-10T12:00:00Z")), true);
  assert.equal(estPeriodeNoel(t("2026-12-31T12:00:00Z")), true);
  assert.equal(estPeriodeNoel(t("2027-01-01T12:00:00Z")), true);
  assert.equal(estPeriodeNoel(t("2027-01-06T12:00:00Z")), true);
  assert.equal(estPeriodeNoel(t("2027-01-07T12:00:00Z")), false);
  assert.equal(estPeriodeNoel(t("2026-11-30T12:00:00Z")), false);
  assert.equal(estPeriodeNoel(t("2027-06-15T12:00:00Z")), false);
  assert.equal(estPeriodeNoel(t("2030-12-24T12:00:00Z")), true);
});

test("bornes à l'heure de Paris, pas en UTC", () => {
  // 30/11 23h30 UTC = 1/12 00h30 à Paris (UTC+1) : déjà Noël.
  assert.equal(estPeriodeNoel(t("2026-11-30T23:30:00Z")), true);
  // 30/11 22h59 UTC = 30/11 23h59 à Paris : pas encore.
  assert.equal(estPeriodeNoel(t("2026-11-30T22:59:00Z")), false);
  // 6/1 22h59 UTC = 6/1 23h59 à Paris : encore Noël.
  assert.equal(estPeriodeNoel(t("2027-01-06T22:59:00Z")), true);
  // 6/1 23h00 UTC = 7/1 00h00 à Paris : fini.
  assert.equal(estPeriodeNoel(t("2027-01-06T23:00:00Z")), false);
});

test("forçage par l'adresse : ?noel=1 allume, ?noel=0 éteint, sinon rien", () => {
  assert.equal(forcage("?noel=1"), true);
  assert.equal(forcage("?a=b&noel=0"), false);
  assert.equal(forcage(""), null);
  assert.equal(forcage("?noel=oui"), null);
});

test("actif : forçage d'abord, puis mémoire de l'onglet, puis la date", () => {
  const ete = t("2027-06-15T12:00:00Z");
  const decembre = t("2026-12-10T12:00:00Z");
  assert.equal(actif({ date: ete }), false);
  assert.equal(actif({ date: decembre }), true);
  assert.equal(actif({ date: ete, recherche: "?noel=1" }), true);
  assert.equal(actif({ date: decembre, recherche: "?noel=0" }), false);
  assert.equal(actif({ date: ete, memoire: "1" }), true);
  assert.equal(actif({ date: decembre, memoire: "0" }), false);
  assert.equal(actif({ date: ete, recherche: "?noel=0", memoire: "1" }), false);
});

test("image Noël : même castor, taille adaptée à l'affichage", () => {
  assert.equal(imageNoel("/assets/img/castors/professeur.svg", 230), "/assets/img/castors/noel/professeur-480.webp");
  assert.equal(imageNoel("/assets/img/castors/direction.svg", 120), "/assets/img/castors/noel/direction-480.webp");
  assert.equal(imageNoel("/assets/img/castors/eleve.svg", 26), "/assets/img/castors/noel/eleve-96.webp");
  assert.equal(imageNoel("/assets/img/castors/eleve.svg", 48), "/assets/img/castors/noel/eleve-96.webp");
  assert.equal(imageNoel("https://myclassflow.fr/assets/img/castors/eleve.svg", 140), "/assets/img/castors/noel/eleve-480.webp");
  assert.equal(imageNoel("/assets/img/og-classflow.png", 40), null);
});

test("chaque page générée charge le script Noël (bascule sans redéploiement)", async () => {
  const { readFileSync } = await import("node:fs");
  const { PAGES, PAGE_404 } = await import("../outils/pages.mjs");
  const fichiers = [...PAGES.map((p) => `.${p.chemin}index.html`), "404.html"];
  for (const f of fichiers) {
    assert.ok(readFileSync(f, "utf8").includes('<script type="module" src="/assets/js/noel.js"></script>'), `${f} : noel.js absent (npm run generer)`);
  }
  assert.ok(PAGE_404);
});

test("cas limites : forçage contre mémoire, seuil 48/49 px, adresse versionnée", () => {
  assert.equal(actif({ date: t("2027-06-15T12:00:00Z"), recherche: "?noel=1", memoire: "0" }), true);
  assert.equal(imageNoel("/assets/img/castors/eleve.svg", 49), "/assets/img/castors/noel/eleve-480.webp");
  assert.equal(imageNoel("/assets/img/castors/eleve.svg?v=2", 26), "/assets/img/castors/noel/eleve-96.webp");
});

test("Intl en panne : pas de thème, pas d'erreur", () => {
  const vrai = Intl.DateTimeFormat;
  Intl.DateTimeFormat = function () { throw new RangeError("fuseau inconnu"); };
  try { assert.equal(estPeriodeNoel(t("2026-12-10T12:00:00Z")), false); }
  finally { Intl.DateTimeFormat = vrai; }
});

// Retour de recette de Joseph (11/12/2026) : ni guirlande ni neige, seulement les mascottes.
test("thème Noël : mascottes seulement, ni guirlande ni neige", async () => {
  const { readFileSync, existsSync } = await import("node:fs");
  const js = readFileSync("assets/js/noel.js", "utf8");
  assert.ok(!/neige|noel\.css/.test(js), "noel.js ajoute encore la neige ou la feuille Noël");
  assert.ok(!existsSync("assets/css/noel.css"), "assets/css/noel.css (guirlande, neige) doit disparaître");
});

// Demande de Joseph (11/12/2026) : dans le logo du haut, « My » en encre, « ClassFlow » en corail texte.
test("logo du haut : My en noir, ClassFlow en corail", async () => {
  const { readFileSync } = await import("node:fs");
  for (const f of ["index.html", "enseignants/index.html", "ecoles/tarifs/index.html"]) {
    assert.match(readFileSync(f, "utf8"), /<a class="brand" href="\/">.*<span class="brand-nom">My<span class="brand-cf">ClassFlow<\/span><\/span><\/a>/, f);
  }
  const css = readFileSync("assets/css/base.css", "utf8");
  assert.match(css, /\.brand-cf\{color:var\(--coral-600\)\}/);
});
