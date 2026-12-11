import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { PAGES, PAGE_404 } from "../outils/pages.mjs";
import { page, ESPACES } from "../outils/gabarits.mjs";
import { CASTOR_DE } from "../outils/corps/castors.mjs";
import { THEMES, lienFiche, nomLie } from "../outils/corps/catalogue.mjs";
import { fonctionnalites } from "../outils/corps/fonctionnalites.mjs";
import { megaMenu } from "../outils/corps/mega-menu.mjs";
import { FICHES } from "../outils/corps/fiches/index.mjs";
import { adresseFiche, arianeFiche } from "../outils/corps/fiche.mjs";
import { sitemap, robots, llms, dateModification, aujourdhui, ROBOTS_IA } from "../outils/racine.mjs";
import { EVENEMENTS } from "../outils/corps/evenements.mjs";

test("chaque page a un titre, une description, un canonical et la barre de son espace", () => {
  for (const p of PAGES) {
    const html = page(p);
    assert.match(html, /<title>[^<]*ClassFlow[^<]*<\/title>/, p.chemin);
    assert.match(html, /<meta name="description" content="[^"]{50,}"/, p.chemin);
    if (p.indexable === false) assert.match(html, /<meta name="robots" content="noindex"/);
    else assert.ok(html.includes(`<link rel="canonical" href="https://myclassflow.fr${p.chemin}"`), p.chemin);
    if (p.espace) assert.ok(html.includes(ESPACES[p.espace].libelle), p.chemin);
  }
});

test("référencement : titre, description et grand titre distincts sur chaque page", () => {
  const vus = { titre: new Map(), description: new Map(), h1: new Map() };
  for (const p of PAGES) {
    const html = page(p);
    const h1s = [...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/gs)];
    assert.equal(h1s.length, 1, `${p.chemin} : ${h1s.length} grands titres`);
    const valeurs = { titre: p.titre, description: p.description, h1: h1s[0][1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() };
    for (const [cle, v] of Object.entries(valeurs)) {
      assert.ok(!vus[cle].has(v), `${cle} identique : ${vus[cle].get(v)} et ${p.chemin}`);
      vus[cle].set(v, p.chemin);
    }
  }
});

test("titres de l'entrée et de l'espace Enseignants : 50 à 60 caractères, la marque une seule fois", () => {
  // Les pages Événements empruntent seulement la barre de l'espace Enseignants.
  for (const p of PAGES.filter((x) => x.espace === "enseignants" && x.rubrique !== "evenements")) {
    assert.ok(p.titre.length >= 50 && p.titre.length <= 60, `${p.chemin} : ${p.titre.length} caractères`);
    assert.equal(p.titre.match(/MyClassFlow/g).length, 1, p.chemin);
  }
});

test("le nom « Class Flow » en deux mots n'apparaît plus", () => {
  for (const p of PAGES) assert.ok(!page(p).includes("Class Flow "), p.chemin);
});

test("les fichiers générés sont à jour (lancer npm run generer)", () => {
  for (const p of PAGES) {
    const fichier = `.${p.chemin}index.html`;
    assert.ok(existsSync(fichier), `${fichier} absent`);
    // Fins de ligne normalisées : un clone Windows peut les écrire en CRLF.
    assert.equal(readFileSync(fichier, "utf8").replace(/\r\n/g, "\n"), page(p), `${fichier} n'est pas à jour`);
  }
});

test("tous les liens internes pointent vers une page existante", () => {
  const chemins = new Set(PAGES.map((p) => p.chemin));
  for (const p of PAGES) {
    for (const [, href] of page(p).matchAll(/href="(\/[^"#?]*)/g)) {
      if (href.startsWith("/assets/") || href.startsWith("/presentation/") || href === "/sitemap.xml") continue;
      assert.ok(chemins.has(href), `${p.chemin} → ${href} introuvable`);
    }
  }
});

test("sitemap.xml, robots.txt et llms.txt à jour", () => {
  const plan = readFileSync("sitemap.xml", "utf8");
  const indexables = PAGES.filter((p) => p.indexable !== false);
  for (const p of indexables) assert.ok(plan.includes(`<loc>https://myclassflow.fr${p.chemin}</loc>`), p.chemin);
  for (const p of PAGES.filter((p) => p.indexable === false)) assert.ok(!plan.includes(`<loc>https://myclassflow.fr${p.chemin}</loc>`), p.chemin);
  assert.equal(plan, sitemap(indexables.map((p) => ({ chemin: p.chemin, lastmod: dateModification(`.${p.chemin}index.html`) }))), "sitemap.xml n'est pas à jour");
  assert.equal(readFileSync("robots.txt", "utf8"), robots(), "robots.txt n'est pas à jour");
  assert.equal(readFileSync("llms.txt", "utf8"), llms(PAGES), "llms.txt n'est pas à jour");
});

test("sitemap : une date de modification réelle par page, jamais dans le futur", () => {
  const dates = [...readFileSync("sitemap.xml", "utf8").matchAll(/<url><loc>[^<]+<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod><\/url>/g)].map((m) => m[1]);
  assert.equal(dates.length, PAGES.filter((p) => p.indexable !== false).length);
  for (const d of dates) assert.ok(d >= "2026-01-01" && d <= aujourdhui(), d);
});

test("robots.txt : tout le site ouvert, robots des IA autorisés nommément, plan du site déclaré", () => {
  const txt = robots();
  const groupes = txt.split("\n\n").filter((g) => g.startsWith("User-agent:"));
  for (const agent of ["*", ...ROBOTS_IA]) {
    const g = groupes.find((x) => x.startsWith(`User-agent: ${agent}\n`));
    assert.ok(g, `${agent} absent`);
    assert.equal(g, `User-agent: ${agent}\nAllow: /`, agent);
  }
  for (const agent of ["GPTBot", "OAI-SearchBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) assert.ok(ROBOTS_IA.includes(agent), agent);
  assert.ok(!/Disallow/.test(txt));
  assert.match(txt, /^Sitemap: https:\/\/myclassflow\.fr\/sitemap\.xml$/m);
});

test("llms.txt : titre, résumé, liens absolus vers des pages existantes, chaque fiche citée, prix de tarifs.js", async () => {
  const { offreEnseignant, PLANCHER_ECOLE } = await import("../assets/js/tarifs.js");
  const txt = llms(PAGES);
  assert.match(txt, /^# MyClassFlow\n\n> .{80,}\n/);
  const chemins = new Set([...PAGES.map((p) => p.chemin), "/llms-full.txt"]);
  const liens = [...txt.matchAll(/\]\((https:\/\/myclassflow\.fr)?([^)]*)\)/g)];
  assert.ok(liens.length >= 8);
  for (const [, absolu, chemin] of liens) {
    assert.ok(absolu, `${chemin} : lien relatif`);
    assert.ok(chemins.has(chemin), `${chemin} introuvable`);
  }
  for (const f of FICHES) assert.ok(txt.includes(`(https://myclassflow.fr${adresseFiche(f)})`), f.slug);
  for (const v of [offreEnseignant(false).prix, offreEnseignant(true).prix, PLANCHER_ECOLE]) assert.ok(txt.includes(v.toFixed(2).replace(".", ",")), String(v));
  // Aucune note ni avis sur MyClassFlow ; seuls les avis entre collègues de la base commune sont décrits (#37).
  const horsBaseCommune = txt.split("\n").filter((l) => !l.includes("/base-commune/")).join("\n");
  assert.ok(!/\b(?:note|avis|étoiles?)\b/i.test(horsBaseCommune), "aucune note ni avis");
});

test("17 pages plus les fiches : l'entrée, quatre pages par espace, événements, CGV, confidentialité et une page par fiche", () => {
  assert.equal(PAGES.length, 17 + FICHES.length);
  assert.equal(new Set(PAGES.map((p) => p.chemin)).size, 17 + FICHES.length);
});

test("offre salon fermée (MCF-App#549) : plus de page /salon/ ni de lien vers elle ou vers salon=1", () => {
  assert.equal(PAGES.find((p) => p.chemin === "/salon/"), undefined);
  assert.ok(!existsSync("./salon/index.html"));
  for (const p of [...PAGES, PAGE_404]) {
    const html = page(p);
    assert.doesNotMatch(html, /href="(?:https:\/\/myclassflow\.fr)?\/salon\//, p.chemin);
    assert.doesNotMatch(html, /salon=1/, p.chemin);
  }
});

test("CGU et CGV : page générée, garde-fous et pied commun", () => {
  const cgv = PAGES.find((p) => p.chemin === "/cgv/");
  assert.ok(cgv);
  const htmlCgv = page(cgv);
  assert.ok(existsSync("./cgv/index.html"));
  assert.doesNotMatch(htmlCgv, /Projet à relire|À COMPLÉTER/u);
  assert.match(htmlCgv, /<h1 class="t">Conditions générales d’utilisation et de vente \(CGU et CGV\)<\/h1>/);
  assert.match(htmlCgv, /<title>CGU et CGV — Conditions générales MyClassFlow<\/title>/);
  assert.match(htmlCgv, /SIRET : 100 495 142 00018/);
  for (const p of PAGES) assert.match(page(p), /<a href="\/cgv\/">CGU et CGV<\/a>/, p.chemin);
});

test("CGU et CGV : compte gratuit, 15 rubriques dans l'ordre, montants de tarifs.js, plus de lien fixe de portail", async () => {
  const { EN_VIGUEUR_LE } = await import("../outils/corps/cgv.mjs");
  const { offreEnseignant, offreAdapter, PRIX_SALON, euros } = await import("../assets/js/tarifs.js");
  const html = page(PAGES.find((p) => p.chemin === "/cgv/"));
  const titres = [...html.matchAll(/<h2>([^<]+)<\/h2>/g)].map((m) => m[1]);
  assert.deepEqual(titres, [
    "1. Identité de l’éditeur",
    "2. Objet",
    "3. Compte gratuit",
    "4. Offres et prix",
    "5. Une seule offre par compte",
    "6. Souscription et paiement",
    "7. Abonnement avec engagement",
    "8. Abonnement sans engagement",
    "9. Gérer mon abonnement",
    "10. Fin de l’abonnement",
    "11. Parrainage",
    "12. Offres passées",
    "13. Réclamations",
    "14. Données personnelles",
    "15. Droit applicable et juridiction",
  ]);
  for (const o of [
    offreEnseignant(false), offreEnseignant(true),
    offreAdapter("essentiel", false), offreAdapter("essentiel", true),
    offreAdapter("illimite", false), offreAdapter("illimite", true),
  ]) assert.ok(html.includes(`${euros(o.prix)}/mois TTC`), euros(o.prix));
  assert.ok(html.includes(`${euros(PRIX_SALON.enseignant)}/mois TTC`));
  assert.ok(html.includes(`${euros(PRIX_SALON.parent)}/mois TTC`));
  assert.ok(html.includes(`en vigueur au ${EN_VIGUEUR_LE}`));
  assert.doesNotMatch(html, /billing\.stripe\.com/);
  assert.match(html, /href="\/ecoles\/tarifs\/"/);
  // T55, rubrique 4 (3e contrôle) : aucun changement direct d'offre laissé
  // entendre ; il faut d'abord résilier, sauf Essentiel ↔ Illimité sans
  // engagement dans « Gérer mon abonnement ».
  const compteGratuit = html.split("<h2>3. Compte gratuit</h2>")[1].split("<h2>")[0];
  for (const texte of ["usage personnel ou pédagogique conforme à la loi", "contenu illicite", "données sensibles concernant des élèves", "restent les siens", "licence limitée", "manquement grave", "Mon compte", "fiches des élèves et les données qui y sont liées"])
    assert.ok(compteGratuit.includes(texte), texte);
  const rubrique5 = html.split("<h2>5. Une seule offre par compte</h2>")[1].split("<h2>")[0];
  assert.doesNotMatch(rubrique5, /quitte l’offre/);
  assert.match(rubrique5, /il faut d’abord résilier l’abonnement en cours/);
  assert.match(rubrique5, /Essentiel et Illimité sans engagement/);
});

test("CGU et CGV : rubrique Parrainage (MCF-App#557, règles du 11/12/2026)", () => {
  const html = page(PAGES.find((p) => p.chemin === "/cgv/"));
  const r = html.split("<h2>11. Parrainage</h2>")[1].split("<h2>")[0];
  assert.match(r, /à compter du 15 décembre 2026/);
  assert.match(r, /un enseignant parraine un enseignant, une famille parraine une famille/);
  assert.match(r, /nouveau compte/);
  assert.match(r, /entre le 1er décembre et le 6 janvier/);
  assert.match(r, /dans les 30 jours/);
  assert.match(r, /50 % de réduction sur son premier mois/);
  assert.match(r, /déduit de ses mensualités suivantes/);
  assert.match(r, /plein tarif de sa formule/);
  assert.match(r, /plus de 14 jours/);
  assert.match(r, /première mensualité/);
  assert.match(r, /12 filleuls/);
  assert.match(r, /pendant 3 mois/);
  assert.match(r, /même adresse e-mail ou la même carte bancaire/);
  assert.match(r, /ni remboursables ni convertibles en argent/);
  assert.match(r, /les mois déjà acquis restent dus/);
});

test("confidentialité : page générée, liée depuis les CGV et le pied commun", () => {
  const confidentialite = PAGES.find((p) => p.chemin === "/confidentialite/");
  assert.ok(confidentialite);
  assert.ok(existsSync("./confidentialite/index.html"));
  assert.match(page(PAGES.find((p) => p.chemin === "/cgv/")), /href="\/confidentialite\/"/);
  for (const p of PAGES) assert.match(page(p), /<a href="\/confidentialite\/">Confidentialité<\/a>/, p.chemin);
});

test("confidentialité : finalités e-mails, Brevo, suivi anonyme et durées", () => {
  const html = page(PAGES.find((p) => p.chemin === "/confidentialite/"));
  for (const texte of [
    "mails d’accompagnement et de nouveautés : intérêt légitime",
    "un clic dans chaque e-mail",
    "Mon compte › Préférences › E-mails",
    "mails d’information sur le compte et l’offre : exécution du contrat",
    "Brevo</strong> (Sendinblue SAS, France)",
    "adresse e-mail et prénom, pour l’envoi des mails",
    "Nos mails peuvent contenir une image invisible et des liens de redirection de notre prestataire Brevo. Ils ne servent qu’à compter globalement les ouvertures et les clics : ces statistiques sont anonymes et ne sont jamais rattachées à votre compte ni à votre adresse.",
    "préférences d’e-mails sont conservées tant que le compte existe",
    "journal d’envoi des e-mails est conservé 24 mois",
  ]) assert.ok(html.includes(texte), texte);
});

test("événements : pages générées, contenus convenus, pied commun et aucun renvoi vers l'offre salon", () => {
  const liste = PAGES.find((p) => p.chemin === "/evenements/");
  const article = PAGES.find((p) => p.chemin === "/evenements/forum-avenirs-2026/");
  assert.ok(liste && article);
  assert.ok(existsSync("./evenements/index.html"));
  assert.ok(existsSync("./evenements/forum-avenirs-2026/index.html"));
  const htmlListe = page(liste);
  const htmlArticle = page(article);
  assert.match(htmlListe, /<h1 class="t">Événements<\/h1>/);
  assert.match(htmlListe, /À venir/);
  assert.match(htmlListe, /Passés/);
  assert.match(htmlListe, /Les comptes rendus de nos événements apparaîtront ici\./);
  for (const texte of ["Forum Avenirs", "Samedi 14 novembre 2026, de 9 h à 14 h", "Institut Montalembert", "28 boulevard Gambetta, 94130 Nogent-sur-Marne", "voir l’application en démonstration", "Une offre spéciale est réservée aux visiteurs sur place."])
    assert.ok(htmlArticle.includes(texte), texte);
  for (const href of ["/enseignants/", "/parents-enfants/", "https://www.openstreetmap.org/search?query=28%20boulevard%20Gambetta%2094130%20Nogent-sur-Marne"])
    assert.ok(htmlArticle.includes(`href="${href}"`), href);
  for (const p of [...PAGES, PAGE_404]) assert.match(page(p), /<a href="\/evenements\/">Événements<\/a>/, p.chemin);
  for (const html of [htmlListe, htmlArticle]) assert.doesNotMatch(html, /href="\/salon\//);
  // Onglet Événements dans la barre du haut de toute page à en-tête, actif sur les pages Événements.
  for (const p of PAGES.filter((p) => p.espace)) assert.match(page(p), /<a class="nav-link[^"]*" href="\/evenements\/"/, p.chemin);
  for (const html of [htmlListe, htmlArticle]) {
    assert.match(html, /<header class="header">/);
    assert.match(html, /<a class="nav-link cur" href="\/evenements\/" aria-current="page">Événements<\/a>/);
  }
  assert.match(htmlArticle, /<a href="\/evenements\/">← Tous les événements<\/a>/);
  assert.deepEqual(EVENEMENTS.map((e) => e.statut), ["a-venir"]);
});

test("prix des écoles en TTC : aucun « HT » sur les pages tarifs, hors la ligne « Montant HT »", () => {
  for (const chemin of ["/enseignants/tarifs/", "/ecoles/tarifs/", "/ecoles/"]) {
    const p = PAGES.find((x) => x.chemin === chemin);
    const texte = page(p).replace(/<[^>]+>/g, " ").replace("Montant HT", "");
    assert.ok(!/\bHT\b/.test(texte), chemin);
  }
});

test("mascottes castor : chaque page référence ses castors, en <img> décoratif, et les fichiers existent", () => {
  const ATTENDUS = {
    "/": ["professeur", "direction", "eleve"],
    "/enseignants/": ["professeur", "direction"],
    "/ecoles/": ["direction"],
    "/parents-enfants/": ["eleve", "direction"],
    "/enseignants/tarifs/": ["professeur", "direction"],
    "/parents-enfants/tarifs/": ["eleve", "direction"],
  };
  for (const nom of ["professeur", "direction", "eleve"]) assert.ok(existsSync(`./assets/img/castors/${nom}.svg`), nom);
  for (const [chemin, noms] of Object.entries(ATTENDUS)) {
    const html = page(PAGES.find((p) => p.chemin === chemin));
    for (const nom of noms) assert.ok(html.includes(`src="/assets/img/castors/${nom}.svg"`), `${chemin} : castor ${nom} absent`);
  }
  for (const p of PAGES) {
    const html = page(p);
    assert.ok(!html.includes("<svg version"), `${p.chemin} : castor intégré au HTML`);
    for (const [img] of html.matchAll(/<img [^>]*castors\/[^>]*>/g)) {
      assert.match(img, /alt=""/, p.chemin);
      assert.match(img, /width="\d+" height="\d+"/, p.chemin);
      assert.match(img, /decoding="async"/, p.chemin);
    }
  }
});

test("badges de remise : toujours le pourcentage calculé à partir des prix", async () => {
  const { remiseEnseignant, remiseAdapter } = await import("../assets/js/tarifs.js");
  const attendu = { enseignants: [remiseEnseignant()], "parents-enfants": [remiseAdapter("essentiel"), remiseAdapter("illimite")] };
  for (const p of PAGES.filter((x) => attendu[x.espace] && ["tarifs", ""].includes(x.rubrique))) {
    const trouves = [...page(p).matchAll(/−(\d+) %/g)].map((m) => Number(m[1]));
    for (const v of trouves) assert.ok(attendu[p.espace].includes(v), `${p.chemin} : −${v} % ne correspond pas aux prix`);
  }
});

test("carte de partage : og:image absolue, dimensions, texte alternatif, fichier PNG 1200 × 630 de moins de 200 Ko", () => {
  for (const p of PAGES) {
    const html = page(p);
    const m = html.match(/<meta property="og:image" content="https:\/\/myclassflow\.fr\/(assets\/img\/og-[\w-]+\.png)" \/>/);
    assert.ok(m, `${p.chemin} : og:image absent`);
    for (const balise of ['<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />', '<meta name="twitter:card" content="summary_large_image" />'])
      assert.ok(html.includes(balise), `${p.chemin} : ${balise}`);
    assert.match(html, /<meta property="og:image:alt" content="[^"]{20,}" \/>/, p.chemin);
    const png = readFileSync(`./${m[1]}`);
    assert.equal(png.subarray(1, 4).toString(), "PNG", m[1]);
    assert.equal(png.readUInt32BE(16), 1200, m[1]);
    assert.equal(png.readUInt32BE(20), 630, m[1]);
    assert.ok(png.length < 200 * 1024, `${m[1]} : ${png.length} octets`);
  }
});

test("formule Essentiel : le nombre d'adaptations vient de tarifs.js, partout où il est affiché", async () => {
  const { ADAPTATIONS_ESSENTIEL } = await import("../assets/js/tarifs.js");
  assert.equal(ADAPTATIONS_ESSENTIEL, 70);
  for (const chemin of ["/parents-enfants/tarifs/", "/parents-enfants/"]) {
    const html = page(PAGES.find((p) => p.chemin === chemin));
    assert.ok(html.includes(`<span class="quota"><i>${ADAPTATIONS_ESSENTIEL}</i> adaptations par mois</span>`), chemin);
    assert.ok(!/(?<!il)limitées/i.test(html), `${chemin} : « limitées » encore présent`);
  }
});

test("bloc équipe : sur l'accueil des trois espaces, photos en fichiers sans métadonnées EXIF", () => {
  const avant = { "/enseignants/": 'id="contact"', "/ecoles/": 'id="contact"', "/parents-enfants/": "Et si l'école de votre enfant" };
  for (const [chemin, suivant] of Object.entries(avant)) {
    const html = page(PAGES.find((p) => p.chemin === chemin));
    const bloc = html.indexOf('<section class="section equipe" id="equipe">');
    assert.ok(bloc > 0, `${chemin} : bloc équipe absent`);
    assert.ok(bloc < html.indexOf(suivant), `${chemin} : le bloc équipe doit précéder ${suivant}`);
    assert.ok(html.includes("Qui est derrière MyClassFlow"), chemin);
    for (const nom of ["Benoist de Montgrand", "Joseph Solier"]) assert.ok(html.includes(`alt="Portrait de ${nom}"`), `${chemin} : ${nom}`);
  }
  for (const p of PAGES) assert.ok(!page(p).includes("data:image/"), `${p.chemin} : image en base64`);
  for (const fichier of ["benoist-de-montgrand", "joseph-solier"]) {
    const jpg = readFileSync(`./assets/img/equipe/${fichier}.jpg`);
    assert.equal(jpg.readUInt16BE(0), 0xffd8, fichier);
    assert.ok(!jpg.includes("Exif\0"), `${fichier} : métadonnées EXIF présentes`);
    assert.ok(jpg.length < 20 * 1024, `${fichier} : ${jpg.length} octets`);
  }
});

test("favicon et icône iPhone : castor professeur, PNG aux bonnes dimensions, moins de 10 ko, déclarés sur chaque page", () => {
  const ICONES = [
    ['<link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png" />', "favicon-32.png", 32],
    ['<link rel="icon" type="image/png" sizes="16x16" href="/assets/img/favicon-16.png" />', "favicon-16.png", 16],
    ['<link rel="apple-touch-icon" sizes="180x180" href="/assets/img/apple-touch-icon.png" />', "apple-touch-icon.png", 180],
  ];
  for (const [, fichier, taille] of ICONES) {
    const png = readFileSync(`./assets/img/${fichier}`);
    assert.equal(png.subarray(1, 4).toString(), "PNG", fichier);
    assert.equal(png.readUInt32BE(16), taille, fichier);
    assert.equal(png.readUInt32BE(20), taille, fichier);
    assert.ok(png.length < 10 * 1000, `${fichier} : ${png.length} octets`);
  }
  for (const p of PAGES) for (const [balise] of ICONES) assert.ok(page(p).includes(balise), `${p.chemin} : ${balise}`);
});

test("logo de l'en-tête : le castor professeur devant « MyClassFlow », vers l'accueil, sur chaque page", () => {
  for (const p of PAGES.filter((x) => x.espace)) {
    const lien = page(p).match(/<a class="brand"([^>]*)>(.*?)<\/a>/);
    assert.match(lien[1], /href="\/"/, p.chemin);
    const marque = lien[2];
    assert.match(marque, /^<img class="castor castor-logo" src="\/assets\/img\/castors\/professeur\.svg" alt="" width="32" height="32" decoding="async"><span class="brand-nom">My<span class="brand-cf">ClassFlow<\/span><\/span>$/, p.chemin);
  }
});

test("sélecteur d'espace : le castor de chaque espace, sans emoji", () => {
  for (const p of PAGES.filter((x) => x.espace)) {
    const html = page(p);
    const pastille = html.match(/<button class="pill"[^>]*>(.*?)<\/button>/)[1];
    assert.ok(pastille.includes(`src="/assets/img/castors/${CASTOR_DE[p.espace]}.svg"`), `${p.chemin} : castor de la pastille`);
    const menu = html.match(/<div class="espace-menu"[^>]*>(.*?)<\/div>/)[1];
    for (const [cle, nom] of Object.entries(CASTOR_DE))
      assert.match(menu, new RegExp(`href="/${cle}/" data-espace="${cle}"><img [^>]*src="/assets/img/castors/${nom}.svg"[^>]*loading="lazy"`), `${p.chemin} : ${cle}`);
    const liensEspace = [...html.matchAll(/<a [^>]*data-espace="[^"]+">.*?<\/a>/g)].map((m) => m[0]).join("");
    for (const texte of [pastille, liensEspace]) assert.ok(!/\p{Extended_Pictographic}/u.test(texte.replace("▾", "")), `${p.chemin} : emoji dans le sélecteur`);
  }
});

test("vocabulaire : les pages décrivent des adaptations, sans catégorie d'élèves", () => {
  // « aménagement » autorisé depuis la phrase de la page écoles choisie par Joseph (14 oct. 2026, 13 h 35)
  const INTERDITS = /troubl|dys|tdah|\btsa\b|\beana\b|diagnost|\bppre\b|\bpai\b|geva|handicap|besoins? (?:particulier|spécifique|éducatif)|livret de parcours|\blpi\b|neuro|déficien|patholog|dispositif|\bprofils?\b/i;
  const sansImages = (t) => t.replace(/data:[a-z/+-]+;base64,[A-Za-z0-9+/=]+/g, "");
  for (const p of PAGES.filter((p) => !p.chemin.startsWith("/evenements/"))) {
    const m = page(p).match(INTERDITS);
    assert.ok(!m, `${p.chemin} : « ${m?.[0]} »`);
  }
  for (const fichier of ["presentation/content.html", "assets/js/formulaire.js", "assets/css/base.css"]) {
    const m = sansImages(readFileSync(fichier, "utf8")).match(INTERDITS);
    assert.ok(!m, `${fichier} : « ${m?.[0]} »`);
  }
});

test("données structurées : JSON valide, prix affichés sur la page même, questions identiques à la page", () => {
  const html = Object.fromEntries(PAGES.map((p) => [p.chemin, page(p)]));
  const graphes = {};
  for (const [chemin, h] of Object.entries(html)) {
    const blocs = [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
    assert.ok(blocs.length <= 1, chemin);
    if (blocs.length) graphes[chemin] = JSON.parse(blocs[0][1])["@graph"];
  }
  for (const chemin of ["/enseignants/", "/enseignants/tarifs/", "/ecoles/tarifs/", "/parents-enfants/", "/parents-enfants/tarifs/"])
    assert.ok(graphes[chemin]?.some((o) => o["@type"] === "SoftwareApplication"), `${chemin} : application absente`);
  assert.ok(graphes["/"].some((o) => o["@type"] === "Organization"), "organisation absente de /");
  for (const [chemin, objets] of Object.entries(graphes))
    for (const app of objets.filter((o) => o["@type"] === "SoftwareApplication"))
      for (const o of app.offers ?? [])
        for (const v of [o.price, o.lowPrice, o.highPrice].filter((x) => x && x !== "0.00"))
          assert.ok(html[chemin].replace(/<script type="application\/ld\+json">.*?<\/script>/s, "").includes(v.replace(".", ",")), `${chemin} : ${app.name} à ${v} € n'est pas affiché sur la page`);
  const faq = graphes["/parents-enfants/"].find((o) => o["@type"] === "FAQPage");
  const visibles = [...html["/parents-enfants/"].matchAll(/<summary>(.*?)<\/summary>/g)].map((m) => m[1]);
  assert.deepEqual(faq.mainEntity.map((q) => q.name), visibles);
  const evenement = graphes["/evenements/forum-avenirs-2026/"].find((o) => o["@type"] === "Event");
  assert.deepEqual(evenement, {
    "@type": "Event",
    name: "Forum Avenirs",
    startDate: "2026-11-14T09:00:00+01:00",
    endDate: "2026-11-14T14:00:00+01:00",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    eventStatus: "https://schema.org/EventScheduled",
    location: {
      "@type": "Place",
      name: "Institut Montalembert",
      address: { "@type": "PostalAddress", streetAddress: "28 boulevard Gambetta", postalCode: "94130", addressLocality: "Nogent-sur-Marne", addressCountry: "FR" },
    },
  });
});

test("fiches explicatives : fil d'Ariane et questions balisés, identiques à la page", () => {
  for (const f of FICHES) {
    const chemin = adresseFiche(f);
    const html = page(PAGES.find((p) => p.chemin === chemin));
    const graphe = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"];
    const ariane = graphe.find((o) => o["@type"] === "BreadcrumbList").itemListElement;
    assert.deepEqual(ariane.map((e) => e.name), arianeFiche(f).map(([nom]) => nom), chemin);
    assert.equal(ariane.at(-1).item, `https://myclassflow.fr${chemin}`, chemin);
    const visibles = [...html.matchAll(/<summary>(.*?)<\/summary>/g)].map((m) => m[1]);
    const balisees = graphe.find((o) => o["@type"] === "FAQPage").mainEntity;
    assert.deepEqual(balisees.map((q) => q.name), visibles, chemin);
    const reponses = [...html.matchAll(/<\/summary><p>(.*?)<\/p><\/details>/g)].map((m) => m[1]);
    assert.deepEqual(balisees.map((q) => q.acceptedAnswer.text), reponses, `${chemin} : réponses`);
    assert.ok(visibles.length >= 4 && visibles.length <= 6, `${chemin} : ${visibles.length} questions`);
    for (const [, href] of html.matchAll(/href="(\/assets\/[^"]+)"/g)) assert.ok(existsSync(`.${href}`), `${chemin} → ${href} absent`);
  }
});

test("fiches explicatives : « À retenir » en tête, intertitres en questions, blocs « Pour qui » et « Fonctionnalités liées » à la fin", () => {
  const FIXES = ["À retenir", "Questions fréquentes", "Pour qui", "Fonctionnalités liées"];
  for (const f of FICHES) {
    const chemin = adresseFiche(f);
    const html = page(PAGES.find((p) => p.chemin === chemin));
    const retenir = html.match(/<section class="a-retenir"[^>]*>\s*<h2[^>]*>À retenir<\/h2>\s*<ul>(.*?)<\/ul>/s);
    assert.ok(retenir, `${chemin} : « À retenir » absent`);
    assert.equal([...retenir[1].matchAll(/<li>/g)].length, 3, `${chemin} : 3 puces attendues`);
    assert.ok(html.indexOf('class="a-retenir"') < html.indexOf('class="fiche-partie"'), `${chemin} : « À retenir » doit venir en tête`);
    const h2 = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => m[1]);
    for (const t of h2.filter((x) => !FIXES.includes(x))) assert.ok(t.endsWith(" ?"), `${chemin} : « ${t} » n'est pas une question`);
    assert.deepEqual(h2.slice(-3), ["Questions fréquentes", "Pour qui", "Fonctionnalités liées"], chemin);
    assert.equal(f.publics.length, 3, chemin);
    assert.ok(html.includes(`<meta property="og:image" content="https://myclassflow.fr/assets/img/${f.carte.fichier}" />`), `${chemin} : carte de partage propre à la fiche`);
  }
});

test("données structurées : application sur chaque fiche, une seule organisation, aucune note ni aucun avis", () => {
  const graphes = PAGES.map((p) => [p.chemin, JSON.parse(page(p).match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1] ?? '{"@graph":[]}')["@graph"]]);
  for (const f of FICHES) {
    const app = graphes.find(([c]) => c === adresseFiche(f))[1].find((o) => o["@type"] === "SoftwareApplication");
    assert.ok(app, `${f.slug} : application absente`);
    assert.equal(app.applicationCategory, "EducationalApplication");
    assert.ok(app.operatingSystem);
    if (f.k === "free") assert.deepEqual(app.offers.map((o) => o.price), ["0.00"], f.slug);
  }
  const organisations = graphes.flatMap(([, g]) => g.filter((o) => o["@type"] === "Organization"));
  assert.equal(organisations.length, 1);
  for (const p of [...PAGES, PAGE_404]) assert.ok(!/aggregateRating|"Review"|"Rating"|ratingValue/i.test(page(p)), `${p.chemin} : note ou avis balisé`);
});

test("page Fonctionnalités Enseignants : accueil des fiches, fil d'Ariane affiché et balisé, aucune fiche à venir", () => {
  const html = page(PAGES.find((p) => p.chemin === "/enseignants/fonctionnalites/"));
  const guides = html.match(/<section class="guides"[^>]*>(.*?)<\/section>/s)[1];
  assert.deepEqual([...guides.matchAll(/<a class="guide" href="([^"]+)"/g)].map((m) => m[1]), FICHES.map(adresseFiche));
  assert.ok(html.includes('<nav class="ariane" aria-label="Fil d\'Ariane"><ol><li><a href="/enseignants/">Enseignants</a></li><li aria-current="page">Fonctionnalités</li></ol></nav>'));
  const ariane = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"].find((o) => o["@type"] === "BreadcrumbList");
  assert.deepEqual(ariane.itemListElement.map((e) => [e.name, e.item]), [["Enseignants", "https://myclassflow.fr/enseignants/"], ["Fonctionnalités", "https://myclassflow.fr/enseignants/fonctionnalites/"]]);
  assert.ok(!page(PAGES.find((p) => p.chemin === "/ecoles/fonctionnalites/")).includes('class="guides"'));
});

test("fiches explicatives : chaque outil relié a sa page, les tarifs Enseignants y renvoient, pas l'espace Écoles", () => {
  const chemins = new Set(PAGES.map((p) => p.chemin));
  const relies = THEMES.flatMap((t) => t.outils).filter((o) => o.fiche);
  assert.ok(relies.length > 0);
  for (const o of relies) assert.ok(chemins.has(lienFiche(o)), `${o.nom} → ${lienFiche(o)} sans page`);
  const html = (chemin) => page(PAGES.find((p) => p.chemin === chemin));
  for (const o of relies) {
    assert.ok(html("/enseignants/tarifs/").includes(`<a class="lien-fiche" href="${lienFiche(o)}">`), `tarifs → ${o.nom}`);
    // Contenu propre de la page Fonctionnalités (hors méga-menu) ; un outil `page: false` n'y a pas de carte.
    if (o.page !== false) assert.ok(fonctionnalites("enseignants").includes(`href="${lienFiche(o)}"`), `fonctionnalités → ${o.nom}`);
    assert.ok(html("/enseignants/").includes(nomLie(o)), `accueil → ${o.nom}`);
    assert.ok(megaMenu("enseignants").includes(`<a class="mi" href="${lienFiche(o)}">`), `méga-menu → ${o.nom}`);
  }
  const ecoles = html("/ecoles/");
  for (const slug of ["adaptation-des-supports", "fiches-eleves"])
    assert.ok(ecoles.includes(`/enseignants/fonctionnalites/${slug}/`), `écoles → ${slug}`);
  assert.ok(ecoles.includes('href="/enseignants/fonctionnalites/"'), "écoles → fonctionnalités");
  assert.ok(html("/parents-enfants/").includes('/enseignants/fonctionnalites/adaptation-des-supports/'), "familles → adaptation");
});

test("page 404 : fichier à jour, non indexée, hors du plan du site, liens absolus vers des pages existantes", () => {
  const html = page(PAGE_404);
  assert.equal(readFileSync("404.html", "utf8").replace(/\r\n/g, "\n"), html, "404.html n'est pas à jour (npm run generer)");
  assert.ok(html.includes('<meta name="robots" content="noindex" />'));
  assert.ok(!html.includes('rel="canonical"') && !html.includes("og:url"));
  assert.ok(!readFileSync("sitemap.xml", "utf8").includes("404"));
  const chemins = new Set(PAGES.map((p) => p.chemin));
  for (const [, href] of html.matchAll(/href="([^"#?]*)"/g)) {
    if (href.startsWith("http") || href.startsWith("/assets/") || href.startsWith("/presentation/")) continue;
    assert.ok(chemins.has(href), `404 → ${href} introuvable ou relatif`);
  }
});

test("fiches explicatives : signature et Article avec deux auteurs et des dates cohérentes", () => {
  for (const f of FICHES) {
    const chemin = adresseFiche(f);
    const html = page(PAGES.find((p) => p.chemin === chemin));
    assert.match(html, /Par <a href="\/enseignants\/#equipe">Joseph Solier<\/a> et <a href="\/enseignants\/#equipe">Benoist de Montgrand<\/a>, fondateurs de MyClassFlow · Mis à jour le \d{1,2} \p{L}+ \d{4}/u, chemin);
    const graphe = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"];
    const article = graphe.find((o) => o["@type"] === "Article");
    assert.ok(article, `${chemin} : Article absent`);
    assert.equal(article.author.length, 2, chemin);
    for (const auteur of article.author) {
      assert.equal(auteur["@type"], "Person", chemin);
      assert.equal(auteur.url, "https://myclassflow.fr/enseignants/#equipe", chemin);
      assert.ok(auteur.jobTitle, chemin);
    }
    assert.match(article.datePublished, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(article.dateModified, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(article.dateModified >= article.datePublished, chemin);
  }
});

test("accueil : contenu d'orientation propre, fenêtre de choix cachée dans le HTML", () => {
  const accueil = PAGES.find((p) => p.chemin === "/");
  const html = page(accueil);
  assert.match(html, /L'app qui adapte les supports aux critères pédagogiques de chaque élève et organise la classe\./);
  for (const [titre, href] of [["Enseignants", "/enseignants/"], ["Écoles", "/ecoles/"], ["Familles", "/parents-enfants/"]])
    assert.match(html, new RegExp(`>${titre}<\\/h3>[\\s\\S]*?href="${href}"`));
  // La fenêtre est dans le HTML, cachée (hidden) : seul entree.js l'ouvre, côté navigateur.
  assert.match(html, /<div class="entree" id="entree"[^>]* hidden>/);
  assert.ok(html.includes('/assets/js/entree.js'));
  for (const autre of PAGES.filter((p) => p.chemin !== "/")) assert.ok(!page(autre).includes('id="entree"'), autre.chemin);
  assert.ok(accueil.titre.length <= 60 && accueil.description.length <= 155);
});

test("Google Fonts : quatre familles utilisées, graisses limitées, display=swap", () => {
  // Lexend : version adaptée du comparateur (.ba-adap) ; JetBrains Mono : surtitres, badges, rôles (var(--mono)).
  for (const p of PAGES) {
    const fonts = page(p).match(/https:\/\/fonts\.googleapis\.com\/css2\?[^\"]+/)?.[0] ?? "";
    assert.equal(fonts, "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600&family=Inter:wght@400;500;600;700&family=Lexend:wght@400;600&family=JetBrains+Mono:wght@500;600&display=swap", p.chemin);
  }
});

test("llms-full.txt : Markdown strict, référencé par llms.txt, critères de l'app, pas à pas des fiches", async () => {
  const { llmsFull, llms, critere } = await import("../outils/racine.mjs");
  const { CRITERES_APP } = await import("../outils/corps/criteres-app.mjs");
  const txt = readFileSync("llms-full.txt", "utf8");
  assert.equal(txt, llmsFull(PAGES), "llms-full.txt n'est pas à jour");
  assert.ok(llms(PAGES).includes("(https://myclassflow.fr/llms-full.txt)"));
  assert.match(txt, /^# MyClassFlow : guide complet\n\n> .{80,}\n/);
  for (const t of ["## Présentation", "## Pédagogie : les critères de l'app", "## Comment faire", "### Créer une classe et ajouter des élèves"]) assert.ok(txt.includes(`\n${t}\n`), t);
  // Markdown strict : aucune balise HTML ni entité, liens absolus vers le site seulement.
  assert.doesNotMatch(txt, /<\/?[a-z][^>]*>|&[a-z]+;|&#\d+;/i);
  for (const [, url] of txt.matchAll(/\]\(([^)]+)\)/g)) assert.match(url, /^https:\/\/myclassflow\.fr\//, url);
  assert.doesNotMatch(txt, /supabase|\bapi\b|app\.myclassflow|localhost|127\.0\.0\.1/i);
  // Critères : tous ceux du catalogue actif, aucun critère inactif.
  assert.equal(CRITERES_APP.flatMap(([, l]) => l).length, 49);
  // Un réglage dont le libellé contient une virgule reste un seul réglage.
  assert.ok(txt.includes("« Un peu moins » ; « Beaucoup moins, trois items au moins » ; « Beaucoup moins »"));
  assert.ok(txt.includes("**Changer de police** : Le support est écrit dans une autre police de caractères. Réglage : plusieurs polices au choix."));
  for (const [famille, liste] of CRITERES_APP) {
    assert.ok(txt.includes(`### ${famille}`), famille);
    for (const c of liste) assert.ok(txt.includes(`${critere(c)}\n`), c[0]);
  }
  assert.doesNotMatch(txt, /Agrandir le texte|Luciole/); // critère inactif, police non confirmée en prod
  // Chaque fiche : sa section, ses étapes numérotées et son lien.
  for (const f of FICHES) {
    assert.ok(txt.includes(`### ${f.ariane}\n`), f.slug);
    assert.ok(txt.includes(`(https://myclassflow.fr${adresseFiche(f)})`), f.slug);
    assert.ok(txt.includes(`${f.etapes.length}. **`), `${f.slug} : étapes`);
  }
});

test("feuille du proto réduite par fiche : liée, écrite, plus légère, toujours scopée", async () => {
  const { cssPourPage, adresseCssProto } = await import("../outils/css-page.mjs");
  const complet = readFileSync("assets/css/visuels-proto.css", "utf8");
  for (const p of PAGES) {
    const html = page(p);
    assert.ok(!html.includes('href="/assets/css/visuels-proto.css"'), `${p.chemin} : feuille complète du proto chargée`);
    if (!html.includes('class="maquette-fiche appv-figure')) continue;
    const adresse = adresseCssProto(p.chemin);
    assert.ok(html.includes(`<link rel="stylesheet" href="${adresse}" />`), `${p.chemin} : feuille réduite non liée`);
    const ecrit = readFileSync(`.${adresse}`, "utf8");
    assert.equal(ecrit, cssPourPage(complet, html), `${adresse} : à régénérer (npm run generer)`);
    assert.ok(ecrit.length < complet.length / 2, `${adresse} : ${ecrit.length} octets`);
  }
});

test("feuille réduite : garde les règles utiles, :not() et @keyframes, retire le reste", async () => {
  const { cssPourPage } = await import("../outils/css-page.mjs");
  const css = ".a{x:1}.b{x:2}.a:not(.z){x:3}@media (max-width:9px){.b{x:4}.a .c{x:5}}@keyframes k{0%{x:6}}.a,.b{x:7}";
  const sortie = cssPourPage(css, '<div class="a c"></div>');
  for (const garde of [".a{x:1}", ".a:not(.z){x:3}", ".a .c{x:5}", "@keyframes k{0%{x:6}}", ".a,.b{x:7}"]) assert.ok(sortie.includes(garde), garde);
  for (const retire of ["x:2", "x:4"]) assert.ok(!sortie.includes(retire), retire);
});

test("identité MyClassFlow : organisation décrite avec ses fondateurs, site et application liés, og:locale", () => {
  const html = page(PAGES.find((p) => p.chemin === "/"));
  const graphe = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])["@graph"];
  const organisation = graphe.find((o) => o["@type"] === "Organization");
  assert.match(organisation.description, /^MyClassFlow /);
  assert.deepEqual(organisation.founder.map((f) => f.name), ["Joseph Solier", "Benoist de Montgrand"]);
  assert.ok(html.includes('id="equipe"'), "fondateurs non présentés sur l'accueil");
  assert.equal(graphe.find((o) => o["@type"] === "SoftwareApplication")["@id"], "https://myclassflow.fr/#application");
  for (const p of PAGES) assert.ok(page(p).includes('<meta property="og:locale" content="fr_FR" />'), p.chemin);
});

test("indexation : la présentation protégée et son contenu restent hors de l'index", () => {
  for (const fichier of ["presentation/index.html", "presentation/content.html"]) {
    assert.match(readFileSync(fichier, "utf8"), /<meta name="robots" content="noindex, nofollow"/, fichier);
  }
  assert.ok(!readFileSync("sitemap.xml", "utf8").includes("/presentation/"));
  for (const p of PAGES) assert.doesNotMatch(page(p), /<a href="\/presentation\/">/, `${p.chemin} : lien sans rel="nofollow"`);
});
