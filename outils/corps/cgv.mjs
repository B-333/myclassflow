import {
  ADAPTATIONS_ESSENTIEL,
  PRIX_SALON,
  euros,
  offreAdapter,
  offreEnseignant,
} from "../../assets/js/tarifs.js";

const prixMensuel = (prix) => `${euros(prix)}/mois TTC`;

// Date d'entrée en vigueur des CGV des abonnements payables en ligne (#549),
// fixée au 18 novembre 2026 par décision de Joseph du 18/11 (P13 de la spec).
export const EN_VIGUEUR_LE = "18 novembre 2026";

const ens = { libre: offreEnseignant(false), engage: offreEnseignant(true) };
const ess = { libre: offreAdapter("essentiel", false), engage: offreAdapter("essentiel", true) };
const ill = { libre: offreAdapter("illimite", false), engage: offreAdapter("illimite", true) };

const ligneOffre = (nom, o) =>
  `<li><strong>${nom}</strong> : sans engagement, ${prixMensuel(o.libre.prix)} ; avec engagement, ${prixMensuel(o.engage.prix)} (${o.engage.renvoi.replace(/^Pendant/, "pendant").replace(/\.$/, "")})</li>`;

export default `<article class="page legal">
  <h1 class="t">Conditions générales d’utilisation et de vente (CGU et CGV)</h1>
  <p class="lead">Conditions applicables au compte gratuit et aux abonnements MyClassFlow, en vigueur au ${EN_VIGUEUR_LE}.</p>


  <h2>1. Identité de l’éditeur</h2>
  <ul>
    <li>Titulaire légal : Benoist de Montgrand, entrepreneur individuel (EI)</li>
    <li>Nom commercial : MyClassFlow</li>
    <li>SIRET : 100 495 142 00018</li>
    <li>Adresse : 9 rue Robert II, 21000 Dijon</li>
    <li>E-mail de contact : contact@myclassflow.fr</li>
    <li>Directeur de la publication : Benoist de Montgrand</li>
  </ul>

  <h2>2. Objet</h2>
  <p>Les présentes conditions générales d’utilisation et de vente (« CGU et CGV ») régissent l’accès au compte gratuit et la souscription ainsi que l’utilisation des abonnements MyClassFlow proposés aux enseignants et aux parents, y compris les modalités de paiement et de résiliation.</p>

  <h2>3. Compte gratuit</h2>
  <p>Le compte gratuit permet d’accéder aux fonctionnalités gratuites proposées par MyClassFlow.</p>
  <p>Il est destiné à un usage personnel ou pédagogique conforme à la loi. L’utilisateur s’engage à ne pas y déposer de contenu illicite et à ne pas y renseigner de données sensibles concernant des élèves au-delà de celles demandées par l’application.</p>
  <p>Les contenus déposés par l’utilisateur restent les siens. Il accorde à MyClassFlow une licence limitée à ce qui est nécessaire au fonctionnement du service.</p>
  <p>En cas de manquement grave à ces conditions, MyClassFlow peut suspendre le compte, après en avoir informé l’utilisateur lorsque cela est possible.</p>
  <p>L’utilisateur peut supprimer son compte à tout moment depuis « Mon compte ». Cette suppression efface le compte, les fiches des élèves et les données qui y sont liées.</p>

  <h2>4. Offres et prix</h2>
  <p>Trois abonnements mensuels sont proposés en ligne. Les prix sont indiqués toutes taxes comprises (TTC).</p>
  <ul>
    ${ligneOffre("MyClassFlow Enseignant", ens)}
    ${ligneOffre(`MyClassFlow Famille Essentiel (${ADAPTATIONS_ESSENTIEL} adaptations par mois)`, ess)}
    ${ligneOffre("MyClassFlow Famille Illimité (adaptations illimitées)", ill)}
  </ul>
  <p>Les caractéristiques des offres sont présentées sur les pages <a href="/enseignants/tarifs/">Tarifs Enseignants</a> et <a href="/parents-enfants/tarifs/">Tarifs Famille</a>. Les écoles et établissements bénéficient d’un tarif sur devis, hors paiement en ligne : voir la page <a href="/ecoles/tarifs/">Tarifs Écoles</a>.</p>

  <h2>5. Une seule offre par compte</h2>
  <p>Une adresse e-mail correspond à un compte, et un compte ne peut avoir qu’une seule offre à la fois. Souscrire un abonnement met fin à l’offre gratuite ou à l’offre de lancement en cours, y compris celle de l’autre espace du compte (Enseignant ou Famille) : les offres ne se cumulent pas.</p>
  <p>Un abonnement en cours ne se change pas directement en un autre : pour passer, par exemple, de l’offre Enseignant à une offre Famille, il faut d’abord résilier l’abonnement en cours, puis souscrire la nouvelle offre une fois qu’il a pris fin. Seul le passage entre Essentiel et Illimité sans engagement se fait directement depuis « Gérer mon abonnement » (rubrique 8).</p>

  <h2>6. Souscription et paiement</h2>
  <p>La souscription se fait depuis l’application, rubrique « Choisir mon offre ». Le paiement est traité par Stripe sur sa page de paiement sécurisée ; l’éditeur ne conserve aucune donnée de carte bancaire. Le premier prélèvement a lieu le jour de la souscription, puis chaque mois à la même date. Stripe envoie un reçu par e-mail à chaque prélèvement.</p>
  <p>Tout abonné, enseignant comme parent, qu’il souscrive à titre personnel ou pour son activité professionnelle, dispose d’un délai de 14 jours à compter de la souscription pour exercer son droit de rétractation, sans avoir à motiver sa décision. Ce droit, prévu par l’article L221-18 du Code de la consommation, est accordé à tous les abonnés, y compris à ceux qui ne sont pas des consommateurs au sens de ce code.</p>
  <p>Pour se rétracter, l’abonné utilise le bouton « Me rétracter » de la rubrique « Mon compte » de l’application, présent pendant les 14 jours qui suivent la souscription : le montant remboursé est affiché avant la confirmation, l’abonnement s’arrête aussitôt et un accusé de réception est envoyé par e-mail. Il peut aussi adresser sa demande par e-mail à contact@myclassflow.fr, en utilisant le modèle de formulaire de rétractation ci-dessous ou toute autre déclaration dénuée d’ambiguïté : « À l’attention de MyClassFlow, 9 rue Robert II, 21000 Dijon, contact@myclassflow.fr : je vous notifie par la présente ma rétractation du contrat portant sur l’abonnement MyClassFlow ci-dessous. Abonnement souscrit le : … Nom de l’abonné : … Adresse e-mail du compte : … Date : … »</p>
  <p>En validant le paiement, l’abonné demande expressément que l’abonnement commence immédiatement, sans attendre la fin du délai de rétractation. S’il se rétracte ensuite, il est remboursé de la somme payée, déduction faite d’un montant proportionnel à la période d’abonnement déjà écoulée jusqu’à sa demande. Le remboursement intervient dans les 14 jours suivant la réception de la demande, par le moyen de paiement utilisé lors de la souscription.</p>

  <h2>7. Abonnement avec engagement</h2>
  <p>L’abonnement avec engagement bénéficie d’un prix réduit pendant les premiers mois (6 mois pour l’offre Enseignant, 3 mois pour les offres Famille), puis du plein tarif. L’engagement dure 12 mois pour l’offre Enseignant et 6 mois pour les offres Famille, à compter de la souscription. Une résiliation demandée pendant l’engagement prend effet à la fin de l’engagement : l’abonnement reste actif jusque-là et les mensualités continuent jusqu’à cette date.</p>

  <h2>8. Abonnement sans engagement</h2>
  <p>L’abonnement sans engagement est résiliable à tout moment. La résiliation prend effet à la fin de la période mensuelle déjà payée.</p>

  <h2>9. Gérer mon abonnement</h2>
  <p>Le bouton « Gérer mon abonnement » de l’application ouvre l’espace client Stripe : changer de carte, changer de formule (offres Famille sans engagement), télécharger les factures ou résilier. Le client peut aussi écrire à contact@myclassflow.fr.</p>

  <h2>10. Fin de l’abonnement</h2>
  <p>À la fin de l’abonnement, le compte revient à l’offre gratuite (version gratuite pour les enseignants ; compte gratuit Famille avec 3 adaptations offertes). Les fiches et documents déjà créés ou adaptés restent accessibles.</p>
  <p>En cas d’échec de paiement, Stripe procède automatiquement à de nouvelles tentatives pendant environ deux semaines et en informe le client par e-mail ; les fonctions restent disponibles pendant ce temps. Après la dernière tentative sans succès, l’abonnement prend fin, avec ou sans engagement, et le compte revient à l’offre gratuite.</p>
  <p>La suppression du compte met fin immédiatement à l’abonnement en cours et, le cas échéant, à l’engagement, sans remboursement de la période entamée.</p>

  <h2>11. Parrainage</h2>
  <p>Le programme de parrainage s’applique à compter du 15 décembre 2026.</p>
  <p>Chaque abonné à une offre payante dispose d’un lien de parrainage personnel, affiché dans la rubrique « Mon offre » de l’application. Le parrainage se fait au sein d’un même espace : un enseignant parraine un enseignant, une famille parraine une famille. Est filleul la personne qui crée un nouveau compte MyClassFlow à partir de ce lien.</p>
  <p>Le filleul qui s’inscrit entre le 1er décembre et le 6 janvier bénéficie de son premier mois d’abonnement offert, s’il s’abonne dans les 30 jours qui suivent son inscription. Le reste de l’année, il bénéficie de 50 % de réduction sur son premier mois. Pour un abonnement avec engagement, le montant de cet avantage est déduit de ses mensualités suivantes.</p>
  <p>Pour chaque filleul abonné, le parrain reçoit un mois de son abonnement, au plein tarif de sa formule, déduit de ses prochaines factures. Ce mois lui est acquis lorsque le filleul a conservé son abonnement plus de 14 jours, sans l’avoir résilié ni avoir été remboursé ; si le premier mois du filleul était offert, il ne lui est acquis qu’après le paiement de la première mensualité du filleul. Un parrain peut être récompensé pour 12 filleuls au plus.</p>
  <p>Si le parrain n’est plus abonné au moment où le mois lui est acquis, ce mois est conservé pendant 3 mois : il est déduit de son abonnement s’il se réabonne dans ce délai ; à défaut, il expire.</p>
  <p>Ne donnent droit à aucun avantage le parrainage de soi-même, notamment avec la même adresse e-mail ou la même carte bancaire que le parrain, ainsi que la création d’un compte après la suppression d’un compte précédent. Les mois offerts ne sont ni remboursables ni convertibles en argent.</p>
  <p>MyClassFlow peut modifier ou arrêter le programme de parrainage à tout moment ; les mois déjà acquis restent dus.</p>

  <h2>12. Offres passées</h2>
  <p>L’offre de lancement donne accès à la version complète jusqu’au 31 décembre 2026 aux comptes qui en bénéficient ; un avertissement est affiché du 1er au 10 janvier 2027 et l’offre prend fin le 11 janvier 2027.</p>
  <p>L’offre salon reste applicable à ses abonnés : période d’essai gratuite de 180 jours à compter de la souscription (présentée comme « 6 mois offerts »), carte enregistrée sans prélèvement pendant l’essai, e-mail de rappel envoyé 7 jours avant la fin de l’essai, puis abonnement mensuel reconduit tacitement au prix de ${prixMensuel(PRIX_SALON.enseignant)} pour l’offre Enseignant et de ${prixMensuel(PRIX_SALON.parent)} pour la formule Essentiel destinée aux parents, résiliable à tout moment depuis « Gérer mon abonnement » avec effet à la fin de la période en cours.</p>

  <h2>13. Réclamations</h2>
  <p>Toute réclamation peut être adressée par e-mail à contact@myclassflow.fr.</p>

  <h2>14. Données personnelles</h2>
  <p>Les modalités de traitement des données personnelles sont décrites dans la <a href="/confidentialite/">politique de confidentialité</a>.</p>

  <h2>15. Droit applicable et juridiction</h2>
  <p>Les présentes CGU et CGV sont soumises au droit français. En cas de litige, les juridictions compétentes sont déterminées conformément aux règles légales applicables.</p>
</article>`;
