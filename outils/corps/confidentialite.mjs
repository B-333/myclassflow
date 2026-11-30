import { JETON_CLOUDFLARE_ANALYTICS as MESURE } from "../mesure-audience.mjs";

export default `<article class="page legal">
  <h1 class="t">Politique de confidentialité — MyClassFlow</h1>
  <p class="lead">Comment MyClassFlow traite les données personnelles de ses utilisateurs et des élèves.</p>


  <h2>1. Responsable du traitement</h2>
  <ul>
    <li>Benoist de Montgrand, entrepreneur individuel (EI), nom commercial MyClassFlow</li>
    <li>SIRET : 100 495 142 00018</li>
    <li>Adresse : 9 rue Robert II, 21000 Dijon</li>
    <li>Contact : contact@myclassflow.fr</li>
  </ul>
  <p>Pour les données d’élèves qu’un enseignant saisit dans l’application, MyClassFlow agit pour le compte de cet enseignant, qui décide des informations qu’il y enregistre.</p>

  <h2>2. Données traitées</h2>
  <ul>
    <li><strong>Compte</strong> : adresse e-mail, mot de passe (stocké sous forme chiffrée), nom, prénom et, le cas échéant, établissement.</li>
    <li><strong>Élèves</strong>, saisis par l’enseignant : prénom, nom, sexe, date de naissance, commentaires, observations, aménagements, documents d’accompagnement, adaptations et fiches associées. Certaines de ces informations peuvent concerner la santé d’enfants mineurs : nous recommandons de n’y inscrire que le strict nécessaire.</li>
    <li><strong>Documents</strong> : fichiers, photos et fiches pédagogiques importés pour être adaptés ou conservés.</li>
    <li><strong>Abonnement</strong> : les paiements sont traités par Stripe. MyClassFlow ne reçoit ni ne conserve le numéro de carte bancaire ; il connaît l’état de l’abonnement et l’adresse e-mail associée.</li>
  </ul>

  <h2>3. Finalités et bases légales</h2>
  <ul>
    <li>Fournir le service (compte, classes, adaptations de supports) : exécution du contrat.</li>
    <li>Gérer l’abonnement, la facturation et les rappels avant prélèvement : exécution du contrat et obligations légales.</li>
    <li>Répondre aux demandes envoyées à contact@myclassflow.fr : intérêt légitime.</li>
    <li>Envoyer des mails d’accompagnement et de nouveautés : intérêt légitime. Vous pouvez vous y opposer en un clic dans chaque e-mail ou dans « Mon compte › Préférences › E-mails ».</li>
    <li>Envoyer des mails d’information sur le compte et l’offre : exécution du contrat.</li>
  </ul>
  <p>Nos mails peuvent contenir une image invisible et des liens de redirection de notre prestataire Brevo. Ils ne servent qu’à compter globalement les ouvertures et les clics : ces statistiques sont anonymes et ne sont jamais rattachées à votre compte ni à votre adresse.</p>
  <p>Aucune donnée n’est vendue, ni utilisée à des fins publicitaires.</p>

  <h2>4. Destinataires et sous-traitants</h2>
  <ul>
    <li><strong>OVHcloud</strong> : hébergement des serveurs, de la base de données et des fichiers.</li>
    <li><strong>Google Cloud</strong> (Vision et Gemini, points d’accès situés dans l’Union européenne) : lecture des listes d’élèves importées et adaptation des documents. Le contenu des pages envoyées pour adaptation est transmis tel quel.</li>
    <li><strong>Stripe</strong> : paiement et gestion des abonnements.</li>
    <li><strong>Brevo</strong> (Sendinblue SAS, France) : adresse e-mail et prénom, pour l’envoi des mails.</li>
${MESURE ? `    <li><strong>Cloudflare</strong> (Web Analytics) : mesure de fréquentation du site, sans cookie.</li>
` : ""}  </ul>

  <h2>5. Durées de conservation</h2>
  <p>Les données du compte et des élèves sont conservées tant que le compte est actif. La suppression du compte, depuis l’application, efface le compte, les fiches des élèves et les données qui y sont liées. Les préférences d’e-mails sont conservées tant que le compte existe. Le journal d’envoi des e-mails est conservé 24 mois. Les pièces de facturation sont conservées par Stripe et par l’éditeur pendant la durée imposée par la loi (10 ans pour les documents comptables).</p>

  <h2>6. Sécurité</h2>
  <p>Les échanges avec le site et l’application sont chiffrés (HTTPS). Les mots de passe ne sont jamais stockés en clair. L’accès aux données est réservé au compte qui les a créées, et les données de carte bancaire restent chez Stripe.</p>

  <h2>7. Cookies et stockage local</h2>
  <p>${MESURE ? "Le site et l’application n’utilisent aucun cookie publicitaire. Le site mesure sa fréquentation avec Cloudflare Web Analytics, sans cookie ni suivi individuel : nombre de visites, pages vues et site de provenance (par exemple un lien partagé sur un réseau social)." : "Le site et l’application n’utilisent ni cookie publicitaire ni outil de mesure d’audience."} L’application conserve sur l’appareil quelques préférences techniques (par exemple, la dernière session ouverte ou l’affichage de la visite guidée). La page de paiement Stripe dépose ses propres cookies, nécessaires à la sécurité du paiement.</p>

  <h2>8. Vos droits</h2>
  <p>Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité de vos données. Pour les exercer, écrivez à contact@myclassflow.fr. Vous pouvez aussi introduire une réclamation auprès de la CNIL (<a href="https://www.cnil.fr">www.cnil.fr</a>).</p>
</article>`;
