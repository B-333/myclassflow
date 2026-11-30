// Accueil de l'espace Parents / Enfants (MyClassFlow Famille).
import { texteAdapter, prixHtml, insecables, badgeAdapter } from "../../assets/js/tarifs-ui.js";
import { COCHE, FLECHE, demo, comparateur, FAMILLES, confiance, HEBERGE, RGPD, carteConfiance, etapes, bandeauMailto, EQUIPE } from "./sections.mjs";
import { castorDe } from "./castors.mjs";
import { ADAPTATIONS_ESSENTIEL } from "../../assets/js/tarifs.js";

const e = texteAdapter("essentiel", true, false);
const i = texteAdapter("illimite", true, false);

const question = (q, r) => `<details><summary>${q}</summary><p>${r}</p></details>`;

// Questions fréquentes : affichées en bas de page et reprises dans les données
// structurées (outils/donnees-structurees.mjs).
export const QUESTIONS_PARENTS = [
  ["Dois-je indiquer pourquoi mon enfant a besoin d'un support adapté ?", "Non. Vous cochez simplement les critères pédagogiques qui l'aident&nbsp;: texte agrandi, lignes espacées, consignes en étapes… Vous pouvez les modifier à tout moment."],
  ["Sur quels appareils ?", "Téléphone, tablette et ordinateur : voir la page <a href=\"/parents-enfants/telecharger/\">Télécharger</a>."],
  ["Combien d'enfants ?", "Un abonnement couvre tous les enfants du foyer."],
  ["Puis-je résilier ?", "Sans engagement, à tout moment. Avec engagement, à la fin des 6 mois."],
];

export default `<div class="acc">
  <section class="section hero">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <div class="hero-badge"><span class="pill">Famille</span><span>Pour les familles, <b>tous les enfants du foyer</b></span></div>
        <h1 class="h-display">Les devoirs de votre enfant, <em>adaptés en une photo</em></h1>
        <p class="llede">Prenez en photo la leçon ou l'exercice : MyClassFlow Famille le transforme selon les critères pédagogiques que vous cochez&nbsp;: texte agrandi, lignes espacées, consignes en étapes…</p>
        <div class="hero-actions">
          <a class="lbtn lbtn-primary lbtn-lg" href="https://app.myclassflow.fr/famille/">Essayer gratuitement ${FLECHE}</a>
          <a class="lbtn lbtn-ghost lbtn-lg" href="#exemple">Voir un exemple</a>
        </div>
        <div class="hero-reassure"><span>${COCHE} 3 adaptations offertes</span><span>${COCHE} Sans carte bancaire</span><span>${COCHE} Hébergé en France</span></div>
      </div>
      <div class="hero-demo">
        ${comparateur()}
        ${castorDe("parents-enfants", "castor-hero", 230)}
      </div>
    </div>
  </section>

  ${FAMILLES}

  ${etapes({ titre: "Une photo, trois étapes", texte: "Pas besoin de tout retaper : MyClassFlow Famille part de la page que votre enfant a sous les yeux.", liste: [
    ["1", "Photographiez", "La leçon ou l'exercice", "La leçon, l'exercice ou la page du cahier."],
    ["2", "Cochez", "Les critères utiles", "Texte agrandi, lignes espacées, consignes en étapes… Vous cochez ce qui aide votre enfant."],
    ["3", "Imprimez", "Ou lisez à l'écran", "Une version claire et aérée, prête à imprimer ou à lire."],
  ] })}

  <section class="section exemple" id="exemple">
    <div class="wrap">
      <div class="sec-head center">
        <span class="eyebrow center">Avant / après</span>
        <h2 class="h-section">La page d'origine, et sa version adaptée</h2>
        <p class="llede">Même contenu, même exercice : une consigne à la fois, une police lisible, des lignes espacées.</p>
      </div>
      ${demo({ original: "La page d'origine", annotation: false })}
    </div>
  </section>

  <section class="section apercu" id="tarifs" style="padding-top:0">
    <div class="wrap">
      <h2 class="t">Essayez gratuitement, puis choisissez votre formule</h2>
      <p class="lead">Un abonnement couvre tous les enfants du foyer.</p>
      <div class="cards3">
        <div class="card free">
          <span class="badge vert">Sans carte bancaire</span>
          <h3>Essai gratuit</h3>
          <p class="d">Pour découvrir, sans rien payer</p>
          <div class="old"></div>
          <div class="price">0 €</div>
          <span class="quota"><i>3</i> adaptations offertes</span>
          <div class="grow"></div>
          <a class="btn ghost" href="https://app.myclassflow.fr/famille/">J'essaie gratuitement</a>
        </div>
        <div class="card">
          <span class="badge">${badgeAdapter("essentiel")}</span>
          <h3>Essentiel</h3>
          <p class="d">Les devoirs de la semaine</p>
          <div class="old">${insecables(e.old)}</div>
          <div class="price">${prixHtml(e)}</div>
          <span class="quota"><i>${ADAPTATIONS_ESSENTIEL}</i> adaptations par mois</span>
          <div class="grow"></div>
          <a class="btn ghost" href="/parents-enfants/tarifs/">Je choisis Essentiel</a>
        </div>
        <div class="card hl">
          <span class="pop">Le plus choisi</span>
          <span class="badge">${badgeAdapter("illimite")}</span>
          <h3>Illimité</h3>
          <p class="d">Toutes les leçons, tous les exercices</p>
          <div class="old">${insecables(i.old)}</div>
          <div class="price">${prixHtml(i)}</div>
          <span class="quota"><i>∞</i> adaptations illimitées</span>
          <div class="grow"></div>
          <a class="btn" href="/parents-enfants/tarifs/">Je choisis Illimité</a>
        </div>
      </div>
      <p class="renvoi"><b>*</b> Pendant 3 mois avec un engagement de 6 mois.</p>
      <p class="centre"><a class="lien-suite" href="/parents-enfants/tarifs/">Voir les tarifs →</a></p>
    </div>
  </section>

  <section class="section who" aria-labelledby="adapter-supports">
    <div class="wrap"><div class="sec-head center">
      <span class="eyebrow center">Pour aller plus loin</span>
      <h2 class="h-section" id="adapter-supports">Comprendre l'adaptation des supports</h2>
      <p class="llede"><a class="lien-suite" href="/enseignants/fonctionnalites/adaptation-des-supports/">Découvrir l'adaptation des supports →</a></p>
    </div></div>
  </section>

  ${confiance([
    carteConfiance("photo", "Les photos de votre enfant restent privées", "Elles servent uniquement à produire la version adaptée."),
    HEBERGE, RGPD],
  { titre: "Les données de votre enfant, protégées", texte: "Les devoirs de votre enfant et les critères que vous cochez doivent être protégés. MyClassFlow Famille est conçu pour cela." })}

  ${EQUIPE}

  ${bandeauMailto("ecole")}

  <section class="section" id="questions" style="padding-top:0">
    <div class="wrap">
      <div class="sec-head center">
        <span class="eyebrow center">Questions fréquentes</span>
        <h2 class="h-section">Vos questions</h2>
      </div>
      <div class="faq">
        ${QUESTIONS_PARENTS.map(([q, r]) => question(q, r)).join("\n        ")}
      </div>
    </div>
  </section>
</div>`;
