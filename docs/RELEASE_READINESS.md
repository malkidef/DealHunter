# État de préparation au lancement — DealHunter

Dernière revue : 11 décembre 2026. Branche de revue : `audit/actualisation-etat-2026-12-11` ; branche principale de référence : `main`.

## Vérifications GitHub du 24 novembre 2026

- Commit principal audité : `7d1366ded3867752b6a2c3d2417c2aa11b4267d8` — « Make moderation and private messaging actions retryable ».
- Workflow « Tests DealHunter » : réussi sur ce commit (exécution [45471018287](https://github.com/malkidef/DealHunter/actions/runs/45471018287)).
- Workflow « Tests des règles Firestore » : réussi sur ce commit (exécution [45471018133](https://github.com/malkidef/DealHunter/actions/runs/45471018133)).
- Workflow « pages build and deployment » : réussi sur ce commit (exécution [45471016943](https://github.com/malkidef/DealHunter/actions/runs/45471016943)).
- Les étapes du workflow applicatif ont réussi : tests Python, tests du moteur de matching, vérification des fonctions Firebase et vérification JavaScript de l'application.
- Ces réussites valident les tests automatisés et la publication GitHub Pages. Elles ne prouvent pas que Firebase est configuré en production, que le secret de service account existe, ni que les parcours réels fonctionnent avec deux comptes.

## État du dépôt et publication

- Les dernières corrections intégrées à `main` couvrent la publication et l'édition des offres/besoins, le chargement des demandes de mise en relation, le retour d'état des actions Firebase, la confirmation des transactions, ainsi que la reprise après échec des actions de modération et de messagerie privée.
- GitHub Pages a été construit et publié avec succès sur le commit audité.
- Le projet Firebase `dealhunter-3747b` a été confirmé par son propriétaire comme étant le bon projet.
- Cette confirmation ne prouve pas que Authentication, Firestore, les règles ou les index sont activés/déployés. Aucun déploiement Firebase n'est confirmé.

## Fonctionnalités présentes dans le code

- Catalogue produit et matching planifié via GitHub Actions.
- Matching de services B2B et du marché des compétences.
- Consentement bilatéral et messagerie privée pour les mises en relation.
- Proposition commerciale et confirmations bilatérales.
- Vérification humaine, avis, signalements et détection indicative de doublons.
- Configuration Web Firebase publique pour le projet confirmé.
- Actions applicatives conçues pour afficher un résultat et permettre une nouvelle tentative après échec ; la réussite réelle reste à vérifier dans Firebase.

## Première mise en service recommandée

1. Vérifier/activer Firebase Authentication et Firestore dans le projet confirmé.
2. Exécuter les tests des règles Firestore dans l'émulateur.
3. Déployer uniquement `firestore:rules` et `firestore:indexes`.
4. Créer un compte de service dédié avec privilèges minimaux et enregistrer `FIREBASE_SERVICE_ACCOUNT` dans les secrets GitHub.
5. Lancer manuellement le workflow de matching produits et vérifier les suggestions.
6. Effectuer un test avec deux comptes de test avant d'utiliser de vraies données.

**Ne pas déployer les Cloud Functions à ce stade.** Le dossier `firebase/functions` comprend des déclencheurs historiques sur `seller_listings` et `buyer_requests`, tandis que le catalogue actuel utilise `publicOffers` et `publicNeeds`. Il charge aussi des fonctions Stripe. Une migration et une revue distinctes sont nécessaires avant tout déploiement, qui pourrait nécessiter le plan Blaze et entraîner des coûts.

## Bloqueurs avant ouverture publique

- **Firebase** : le compte de service Admin a réussi une exécution réelle du matching le 24 novembre ; l'activation et le déploiement des règles/index côté client restent non vérifiés ; tests de bout en bout non réalisés.
- **Matching planifié** : au moins une exécution réelle a réussi. Il reste à vérifier les volumes de suggestions produits, leur affichage côté comptes utilisateurs et la régularité du déclenchement planifié.
- **Modération** : attribuer le custom claim `dealhunterAdmin: true` à un réviseur de confiance via Firebase Admin SDK.
- **Préproduction** : tester inscription, publication, matching, consentement, messagerie, transaction, avis, signalements, retrait et effacement.
- **Protection des données** : finaliser bases légales, durées, accès/export/rectification/effacement, incidents et contrats sous-traitants. Voir `docs/PRIVACY_OPERATIONS.md`.
- **Cadre légal** : examiner pays par pays le courtage, l'emploi, la sous-traitance, les qualifications, la consommation, les sanctions et les transferts internationaux.
- **Sources** : vérifier licences et conditions de chaque source ; une annonce collectée n'est jamais un stock confirmé.
- **Paiement/commission** : aucun paiement ne doit être activé avant validation du rôle contractuel de DealHunter et des conditions de facturation. La commission de 5 % est indicative.
- **Capacité** : interface bornée à 500 documents par collection ; batch borné à 5 000 documents actifs par collection et 250 000 comparaisons. Pas de garantie de couverture mondiale exhaustive.
- **Sécurité** : audit indépendant des règles, rôles, accès multi-tenant, abus et flux de contact.

## Contraintes de coût

Le budget initial visé est de 0 €. Ne pas activer de Cloud Functions, Stripe, services payants ou extensions facturées sans décision explicite. Les quotas gratuits ne garantissent ni disponibilité 24/7 ni capacité illimitée.

## Décision de lancement

**DealHunter n'est pas prêt pour une ouverture publique ni pour le traitement de vraies données personnelles.** GitHub Pages est publié, les workflows CI sont verts et le matching serveur a réussi au moins une exécution réelle ; le parcours client Firebase, les règles/index déployés et les tests de bout en bout restent à vérifier. Ne pas prendre de paiements ni annoncer une couverture mondiale complète avant levée des bloqueurs.

## Mise à jour de l'audit — 25 novembre 2026

- Le commit `0e048310d6028238e6fcbf2ff0d1cc2813ccbe34` a ajouté l'envoi d'un e-mail de vérification à la création d'un compte e-mail/mot de passe. Les tests applicatifs, le workflow des règles et GitHub Pages ont réussi sur ce commit. L'envoi réel dépend encore de la configuration Firebase Authentication et doit être testé avec une adresse de test.
- Le workflow de déploiement Firestore a été exécuté avec succès le 25 novembre (36 secondes), d'après la confirmation visuelle du propriétaire du projet. Le déploiement vise les règles et index définis dans `firebase.json`.
- L'audit a détecté que `firestore.rules`, lu directement par les tests unitaires, différait de `firebase/firestore.rules`, le fichier réellement référencé par `firebase.json`. Les deux fichiers ont été synchronisés et le workflow CI vérifie désormais leur égalité avant les tests.
- Le commit de synchronisation des règles est `1fe4281815c65eb4e731e4ec8f0b8855e01d0a88`; le contrôle de parité et les tests applicatifs ont été lancés. Ne considérer les tests de règles comme validés qu'après la fin du workflow correspondant.
- L'interface actuelle ne contient pas de centre de notifications ni de collection Firestore `notifications` identifiée dans les règles. Les notifications push/e-mail ne sont donc pas une fonctionnalité livrée.
- L'inscription envoie un e-mail de vérification, mais l'accès aux actions commerciales n'est pas encore bloqué côté règles pour les comptes dont l'e-mail n'est pas vérifié. L'envoi et l'obligation de vérification sont deux contrôles distincts.
- Le test bout en bout avec deux comptes indépendants, les messages en conditions réelles, les acceptations/refus, les confirmations bilatérales de vente et le parcours d'avis restent à effectuer.
- Le code de paiement Stripe existe dans `firebase/functions/src/payments.js`, mais les Cloud Functions ne sont pas déployées et le paiement reste hors service. Ne pas présenter la commission indicative de 5 % comme encaissée automatiquement.

**Décision inchangée :** ces avancées améliorent la préparation technique, mais ne lèvent pas les blocages de préproduction, de protection des données et de validation juridique. Ne pas ouvrir au public ni accepter de paiements à ce stade.

## Revue complémentaire — état constaté après CI (25 novembre 2026)

### Vérifications automatisées désormais confirmées

- Workflow « Tests DealHunter » : succès sur le commit `3e3fd869` (exécution 45621425250).
- Workflow « Tests des règles Firestore » : succès sur le commit `3e3fd869` (exécution 45621424629), incluant la vérification `cmp firestore.rules firebase/firestore.rules`.
- Publication GitHub Pages : succès sur le commit `3e3fd869` (exécution 45621424719).
- Les workflows sur le commit `91eff02c` ont également terminé avec succès.
- Le propriétaire a fourni une capture confirmant le déploiement réussi des règles et index Firestore (workflow terminé en 36 secondes).

### Incompatibilités fonctionnelles identifiées à corriger avant paiement

- Le parcours d'accord commercial actuel dans `auth.js` crée des documents `deals` avec `sellerUid`, `buyerUid`, `totalAmount`, `commissionAmount` et des statuts `proposed/agreed/completed`.
- Le module Stripe `firebase/functions/src/payments.js` attend un autre modèle : documents `companies`, `sellerCompanyId`, `buyerCompanyId`, `amountTotalCents`, devise et statuts de paiement. Le module n'est pas relié à un parcours de paiement opérationnel dans l'interface.
- Le module Stripe ne doit donc pas être déployé ni activé avant une migration de schéma, des tests d'intégration, une revue de sécurité des transferts et la validation juridique/contractuelle du rôle de la plateforme.
- Les déclencheurs historiques de `firebase/functions/src/index.js` écoutent `seller_listings` et `buyer_requests`, alors que le matching actuel en production utilise `publicOffers` et `publicNeeds` via GitHub Actions. Ne pas déployer ces déclencheurs historiques tels quels.
- Aucun système de notifications applicatives/push/e-mail complet n'a été trouvé dans les règles et l'interface actuelles.
- L'envoi de vérification d'e-mail est présent pour l'inscription e-mail/mot de passe, mais les règles Firestore ne conditionnent pas encore les écritures commerciales au claim `email_verified`. Il faut concevoir et tester cette transition sans bloquer les comptes OAuth valides ni les parcours existants.
- Les règles permettent actuellement à chaque utilisateur de créer/modifier son document `users/{uid}` en propre ; les sous-documents privés sont également gérés par leur propriétaire. Une politique de schéma de profil plus stricte reste à définir avant d'y stocker des rôles ou des champs d'entreprise de confiance.

### Critères non certifiables par CI seule

- Livraison et réception réelles de l'e-mail de vérification.
- Deux comptes Firebase distincts avec deux entreprises différentes.
- Demande, acceptation, refus, accès à la messagerie et partage de coordonnées en conditions réelles.
- Création d'un accord, refus/acceptation, confirmations indépendantes et avis après vente.
- Tests d'accès non autorisé sur le projet Firebase de production.
- Procédures RGPD, documents légaux, traitement des litiges et conformité du paiement.

**Décision :** CI et hébergement sont verts ; le socle Firestore est déployé selon la confirmation visuelle du propriétaire. DealHunter reste en préproduction. Les fonctions de paiement et les déclencheurs Firebase historiques sont explicitement exclus de tout déploiement tant que les incompatibilités ci-dessus ne sont pas résolues.


## Revue complémentaire — vérification e-mail et CI (25 novembre 2026, commit d21c7393)

### Changements et contrôles confirmés
- Les écritures commerciales des catalogues produits et services, demandes de mise en relation, messageries, accords, contacts partagés, avis, profils professionnels et offres d'emploi exigent désormais le claim Firebase `email_verified == true`.
- Les règles ne distinguent pas le fournisseur de connexion : les jetons Google/Apple sont acceptés lorsque Firebase les marque comme vérifiés. Des tests émulateur dédiés couvrent Google et Apple.
- Les contrôles côté interface `requireVerifiedEmail` donnent un retour utilisateur avant les écritures commerciales. Les règles Firestore restent la protection faisant autorité.
- Les fichiers `firestore.rules` et `firebase/firestore.rules` sont identiques (SHA de contenu identique au contrôle du 25 novembre).
- Sur le commit `d21c7393`, les trois workflows sont terminés avec succès : Tests DealHunter (45626112146), Tests des règles Firestore (45626110245) et GitHub Pages (45626108453). Les tests émulateur incluent le nouveau test du marché des compétences.

### Déploiement restant
- Le déploiement Firestore réussi visible précédemment concernait le commit `b5bea58`, antérieur aux règles de vérification e-mail et aux corrections professionnelles. Il ne confirme donc pas le déploiement de la version actuelle.
- Le commit `d21c7393` et les règles actuelles ne doivent être considérés comme déployés en production qu'après une nouvelle exécution réussie du workflow « DealHunter — déployer uniquement Firestore » sur ce commit, avec confirmation `dealhunter-3747b`.
- Aucun déploiement de Cloud Functions ni de Stripe n'est autorisé par cette revue.

### Limites et critères encore ouverts
- Les tests OAuth sont des tests de jetons simulés dans l'émulateur. Les connexions réelles Google et Apple, ainsi que l'envoi/réception d'un e-mail de vérification, restent à tester sur Firebase Authentication.
- Les tests avec deux comptes réels distincts, les parcours commerciaux de bout en bout, les notifications, la conformité RGPD et la validation juridique restent non certifiés.
- DealHunter reste en préproduction. Ne pas accepter de paiements ni ouvrir publiquement avant la levée des bloqueurs.


## Mise à jour de suivi — commit c7d8f842 (25 novembre 2026)

- Les workflows `Tests des règles Firestore`, `Tests DealHunter` et `GitHub Pages` ont tous terminé avec succès sur le commit `c7d8f842`.
- Les tests du marché des compétences couvrent maintenant aussi la modification d'un profil par un compte non vérifié et la décision d'un employeur non vérifié sur une demande.
- Le centre de notifications n'est toujours pas implémenté : aucune collection `notifications`, règle dédiée, interface ou production d'événements n'a été trouvée lors de l'audit du code actuel.
- L'écart entre le schéma `deals` utilisé par `auth.js` et le schéma `companies` / `amountTotalCents` attendu par `firebase/functions/src/payments.js` reste bloquant. Ne pas connecter le module de paiement à l'interface actuelle.
- Le workflow de déploiement Firestore est manuel (`workflow_dispatch`) et exige le champ `confirm_project` égal à `dealhunter-3747b`. Les dernières règles validées sur `c7d8f842` ne sont pas réputées déployées tant qu'une exécution de ce workflow sur le commit actuel n'est pas terminée avec succès.
- Les tests OAuth Google/Apple utilisent des jetons simulés dans l'émulateur ; ils ne remplacent pas une validation des connexions réelles et des e-mails de vérification sur Firebase Authentication.
- Les tests à deux comptes réels, la livraison effective des e-mails, la validation RGPD/juridique et les essais de bout en bout restent à faire.


## Centre de notifications — première couche de sécurité (25 novembre 2026)

- Ajout des règles Firestore `notifications/{notificationId}` : lecture réservée au champ `recipientUid` correspondant à l'utilisateur connecté ; création cliente interdite ; mise à jour limitée au seul champ `readAt` de type timestamp ; suppression autorisée uniquement au destinataire.
- Ajout d'un test émulateur couvrant la lecture croisée, la création cliente forgée, le marquage comme lu, la modification de contenu et la suppression par un tiers.
- Cette modification ne constitue pas encore un centre de notifications fonctionnel : aucun producteur serveur d'événements, compteur non-lu, préférences, interface ni canal e-mail/push n'est déployé. Les notifications ne doivent pas être considérées comme émises tant que ces composants ne sont pas développés et testés.
- Les règles sont modifiées dans les deux fichiers source. Déploiement Firebase requis après validation CI.


## Centre de notifications — interface et consultation (25 novembre 2026)

- Ajout d'un onglet Notifications dans l'interface DealHunter.
- Chargement des 50 notifications les plus récentes du compte connecté, compteur non lues, affichage du titre, du contenu et de la date, action « Marquer comme lue ».
- La lecture reste filtrée par `recipientUid`; les règles Firestore imposent que l'utilisateur ne lise que ses propres documents et ne modifie que `readAt`.
- Tests des règles de confidentialité exécutés avec succès sur le commit `a5a2fa56` (tests DealHunter, règles Firestore et Pages : succès).
- Les commits d'interface `a69ce7b6` et `23c7dd38` sont en cours de validation CI au moment de cette mise à jour.
- Limite restante : aucun déclencheur serveur ne crée encore les notifications lors des événements métier. L'interface peut afficher les notifications créées par un producteur autorisé, mais ne génère pas elle-même les alertes. Pas de push, d'e-mail ni de centre de préférences.


## Notifications métier côté serveur (25 novembre 2026)
- Ajout de déclencheurs Firebase Functions v2 pour les nouvelles demandes de mise en relation, les décisions accepter/refuser, les nouveaux messages après acceptation, les propositions commerciales et les changements de statut de transaction.
- Les notifications sont créées avec l'Admin SDK uniquement ; les identifiants sont déterministes pour éviter les doublons lors des nouvelles tentatives Firebase.
- Le destinataire est calculé à partir des participants enregistrés côté serveur. Les messages ne déclenchent une notification que si la demande associée est acceptée et que l'expéditeur est bien participant.
- Les contenus sont bornés en longueur ; aucune donnée de paiement ou coordonnée privée n'est copiée dans la notification.
- Commit d'implémentation : `0e762d26914516a071475b29ae70a4b5a43620da`.
- Les workflows GitHub Actions de tests applicatifs, de règles Firestore et Pages ont été relancés sur ce commit ; leur résultat doit être contrôlé avant toute mise en production.
- IMPORTANT : ces déclencheurs ne sont pas déclarés déployés. Le dépôt ne possède pas encore de workflow de déploiement ciblé de ces seules fonctions. Ne pas déployer toutes les fonctions existantes sans audit préalable : l'index contient aussi des anciens déclencheurs sur `seller_listings`/`buyer_requests` et le module de paiements. Stripe reste désactivé.


## Déploiement isolé des notifications (25 novembre 2026)
- Ajout du workflow manuel `.github/workflows/deploy-notification-functions.yml`.
- Le workflow exige la saisie exacte de `dealhunter-3747b`, vérifie que le secret de compte de service cible ce même projet et déploie uniquement les cinq fonctions de notification.
- Il ne déploie ni les anciens déclencheurs de matching, ni les fonctions de paiement/Stripe, ni les règles Firestore.
- Workflow enregistré au commit `977e53fc8652890b1029e5cfd8af9426e96dc083`.
- État : workflow disponible, mais aucun déploiement de production n'a été lancé depuis cette modification. Le lancement manuel et son résultat restent nécessaires ; les permissions IAM, APIs Firebase/Cloud Functions et éventuelle facturation doivent être confirmées par le résultat de ce déploiement.


## Blocage de déploiement des notifications — 25 novembre 2026

- Le workflow isolé `deploy-notification-functions.yml` a été lancé pour le projet `dealhunter-3747b`, mais Firebase a interrompu le déploiement avant la publication des fonctions.
- Erreur exacte : `Permissions denied enabling cloudfunctions.googleapis.com`. Le compte de service du workflow possède `Service Usage Consumer`, mais ne dispose pas du droit d'activer les API du projet. Firebase a également signalé les API Cloud Build et Artifact Registry comme non activées.
- Action requise par un propriétaire ou administrateur autorisé du projet : activer les API Cloud Functions, Cloud Build et Artifact Registry dans la console Google Cloud. Alternative IAM à examiner par l'administrateur : accorder temporairement au compte de service le rôle `Service Usage Admin` (`roles/serviceusage.serviceUsageAdmin`) pour l'activation, puis retirer ce rôle si non nécessaire. Ne pas accorder Owner ou Editor.
- L'échec est un refus IAM pendant la vérification/activation des API ; il ne prouve ni un défaut du code ni une publication partielle. Aucune des cinq fonctions de notification n'est considérée comme déployée.
- Revue du schéma applicatif : les demandes `matchRequests` contiennent bien `requesterUid`, `recipientUid`, `requesterCompany`, `product`, `participantUids` et `status`. Les messages `matchMessages` contiennent `requestId`, `senderUid`, `text`. Les transactions `deals` contiennent `participantUids`, `proposerUid`, `product` et les statuts `proposed`, `agreed`, `completed`. Les cinq déclencheurs ajoutés correspondent donc aux champs actuellement écrits par `auth.js` pour ces trois parcours.
- Après activation des API par l'administrateur, relancer le workflow manuel de déploiement. Vérifier ensuite dans Firebase/Google Cloud que les cinq fonctions sont effectivement déployées, puis tester avec deux comptes distincts la création de demande, acceptation/refus, message et proposition/évolution de transaction.
- Les avertissements npm concernant des dépendances dépréciées n'ont pas provoqué cet échec. Ils méritent un suivi de maintenance distinct, sans mise à niveau précipitée du CLI de déploiement.
- Stripe reste désactivé ; ce workflow ne cible que les cinq fonctions de notification.


## Deuxième tentative de déploiement des notifications — 25 novembre 2026

- Nouvelle tentative du workflow : l'API `cloudfunctions.googleapis.com` est désormais activée et reconnue comme disponible.
- Le déploiement reste bloqué lors de l'activation de `artifactregistry.googleapis.com`, avec `Permissions denied enabling artifactregistry.googleapis.com`.
- Le journal indique également que `cloudbuild.googleapis.com` est manquante et que Firebase prévoit de l'activer ; son activation n'est pas confirmée dans cette tentative.
- Action administrateur restante : activer manuellement Artifact Registry et Cloud Build dans le projet `dealhunter-3747b`, avec un compte ayant les droits d'administration des API. Liens directs :
  - `https://console.cloud.google.com/apis/library/artifactregistry.googleapis.com?project=dealhunter-3747b`
  - `https://console.cloud.google.com/apis/library/cloudbuild.googleapis.com?project=dealhunter-3747b`
- Après activation, relancer le workflow `deploy-notification-functions.yml`. Ne pas élargir les droits du compte de service au rôle Owner/Editor ; si l'activation doit être déléguée, l'administrateur peut examiner un droit temporaire limité à Service Usage Admin.
- Les fonctions ne sont pas déclarées déployées tant que le workflow n'a pas terminé avec succès et que leur présence n'a pas été vérifiée dans le projet.


## Notifications sans Cloud Build ni Cloud Functions — 25 novembre 2026

- Pour éviter l'activation d'Artifact Registry et de Cloud Build ainsi que le déploiement Cloud Functions, un worker Node.js Admin SDK est ajouté dans `firebase/functions/src/notification-batch.js`.
- Le workflow `.github/workflows/notification-batch.yml` l'exécute manuellement ou toutes les cinq minutes via GitHub Actions. Il utilise le secret existant `FIREBASE_SERVICE_ACCOUNT`, vérifie que le compte cible exactement `dealhunter-3747b` et n'exécute aucun déploiement Firebase.
- Le worker traite les demandes de mise en relation, leurs décisions, les messages liés à une demande acceptée, les propositions commerciales et les changements de statut des transactions. Les notifications sont créées exclusivement par Admin SDK dans `notifications`; les IDs déterministes évitent les doublons lors des reprises.
- Un checkpoint Admin SDK dans `systemJobs/notificationWorker` permet de reprendre les scans. Une fenêtre de recouvrement de dix minutes protège contre les retards de planification ; le premier passage ne remonte que quinze minutes afin d'éviter l'envoi massif de notifications historiques.
- Cette solution ne nécessite pas les API Cloud Functions, Cloud Build ou Artifact Registry. Elle nécessite toujours l'accès Firestore du compte de service et consomme le quota GitHub Actions. La planification GitHub est indicative : l'exécution peut être retardée et n'est pas un service temps réel garanti.
- La première exécution réelle doit être vérifiée dans Actions. Contrôler le résumé JSON `ok: true`, les compteurs scannés, la création de documents dans `notifications` et la lecture par deux comptes distincts. Le worker n'est pas déclaré opérationnel en production avant ces vérifications.
- Le workflow de déploiement Cloud Functions des notifications n'est plus nécessaire pour ce parcours et a été retiré afin d'éviter un lancement accidentel qui réclamerait les API payantes. Le code historique des fonctions n'est pas supprimé, mais il n'est pas utilisé par le nouveau worker.
- Stripe reste désactivé. Aucun paiement, aucune commission et aucun déploiement de fonction Cloud ne sont activés par cette modification.


### Extension des notifications aux services et à l'emploi

Le worker périodique couvre désormais aussi `serviceMatchRequests` et `workMatchRequests` : création d'une demande, acceptation ou refus. Il traite également les messages de `serviceMatchMessages` et `workMatchMessages`, en vérifiant que la demande associée est acceptée et que l'expéditeur appartient aux participants. Les notifications restent privées, dédupliquées par identifiant déterministe et créées côté serveur via Admin SDK. La validation CI de syntaxe et les tests existants doivent être vérifiés sur le commit qui porte cette extension ; un essai fonctionnel avec deux comptes reste requis.


## Audit technique de reprise — 11 décembre 2026

Cet addendum distingue les éléments confirmés par l'historique GitHub consulté le 11 décembre 2026 des contrôles qui restent à exécuter. Il ne vaut pas validation de production.

### Éléments confirmés dans GitHub

- Dépôt contrôlé : `malkidef/DealHunter`, branche par défaut `main`. L'intégration GitHub connectée dispose des permissions `admin`, `maintain`, `push` et `pull`.
- Derniers commits consultés sur `main` : mise à jour quotidienne BODACC le 10 décembre 2026 à 21:21 UTC, TED à 21:13 UTC, BOAMP à 20:59 UTC, SAM.gov à 01:57 UTC et GSA à 01:23 UTC.
- Exécutions GitHub Actions consultées : matching périodique réussi (run 48660720923), publication GitHub Pages réussie (run 48650487243), collecte BODACC réussie (run 48650447870), collecte TED réussie (run 48648908939), collecte BOAMP réussie (run 48646262166), worker de notifications périodiques réussi (run 48587561262), matching périodique réussi (run 48483484509) et collecte SAM.gov réussie (run 48452574277).
- Ces résultats confirment l'exécution des workflows concernés, pas l'exactitude métier de chaque annonce, la livraison visible de chaque notification ni le bon fonctionnement de tous les parcours utilisateurs.
- Le dépôt présente 21 issues ouvertes au moment de la consultation. Les sujets les plus directement liés aux critères de lancement comprennent : tests de bout en bout, vérification des comptes et des entreprises, sécurité Firestore, notifications, cycle de vie RGPD, transactions, qualité et qualification des sources, et surveillance des automatisations.
- Le dépôt contient des tests Python, des tests JavaScript, des tests de règles Firestore via émulateur et des workflows CI. Le statut le plus récent de ces deux workflows de tests n'a pas été établi lors de cet audit ; ne pas assimiler les succès de collecte/matching/Pages à une validation CI complète.

### Bloqueurs et contrôles prioritaires

1. **Tests CI sur le HEAD actuel** : relever les dernières exécutions de `Tests DealHunter` et `Tests des règles Firestore`, vérifier les SHA testés et corriger toute régression.
2. **Firebase réel** : confirmer dans le projet `dealhunter-3747b` l'état Authentication, les fournisseurs de connexion, les domaines autorisés, les règles et index déployés, les quotas et l'état du compte de service. Aucun accès direct à la console Firebase n'est fourni par le connecteur GitHub utilisé pour cet audit.
3. **Parcours multi-comptes** : tester avec deux comptes distincts l'inscription, vérification e-mail, publication, édition, retrait, matching, demande de contact, acceptation/refus, messagerie, notifications, proposition, acceptation, confirmation et annulation.
4. **Notifications** : le workflow périodique a réussi, mais contrôler ses journaux/résumés, les documents Firestore créés, l'idempotence, les destinataires et la visibilité sur deux comptes. La planification GitHub n'est pas du temps réel garanti.
5. **Matching** : vérifier les volumes, les doublons, les statuts, les correspondances visibles pour le bon acheteur et vendeur, les limites de scan et la qualité des scores. Ne pas conclure à partir du seul statut vert du workflow.
6. **Sources** : vérifier la fraîcheur, les doublons, les erreurs, les liens sources, les dates et les licences/conditions de réutilisation. GSA reste une piste d'enchère non vérifiée ; BODACC reste un signal de cession distinct d'un stock ; les données importées ne sont pas des offres de vendeurs confirmées.
7. **Données personnelles et sécurité** : terminer le cycle export/rectification/effacement, définir les durées de conservation, le contact responsable, la procédure d'incident, la modération, les recours et la revue indépendante des règles.
8. **Transactions et paiement** : conserver Stripe et les paiements désactivés. Le code historique `firebase/functions/src/payments.js` ne doit pas être déployé avant réconciliation du schéma avec les documents `deals`, tests complets et validation juridique/comptable.
9. **Ouverture commerciale** : définir les conditions d'utilisation, la politique de confidentialité, les mentions légales, le rôle exact de DealHunter dans la transaction, la facturation/TVA et les règles pays par pays.

### Périmètre de cet audit

- Aucune donnée Firestore n'a été lue, modifiée ou supprimée.
- Aucun secret, clé privée ou contenu de compte de service n'a été consulté.
- Aucun workflow de déploiement Firebase, aucune fonction Cloud, aucun paiement et aucune modification de facturation n'ont été déclenchés.
- Cet addendum est préparé sur une branche d'audit séparée : `audit/actualisation-etat-2026-12-11`. La branche `main` et le site public ne sont pas modifiés par cet addendum.
- Cet audit ne remplace ni une recette réelle, ni un audit de sécurité indépendant, ni une validation juridique.


## Mise à jour de l'audit — 11 décembre 2026 (branche de travail)

### Contrôles observés
- Le workflow « Tests DealHunter » a réussi sur le commit `9ded3fe7d6c3f351f7cce1288ec6f85430414149`, qui contient les changements fonctionnels TED et leur test.
- Le workflow « Tests des règles Firestore » a réussi sur le même commit (exécution 48683737719).
- Les commits ultérieurs de cette branche portent sur la concurrence des workflows TED et la documentation ; le commit de cartographie RGPD est documentaire. Les tests doivent néanmoins être relancés sur le HEAD final avant fusion.
- La PR de travail est [#34](https://github.com/malkidef/DealHunter/pull/34), maintenue en brouillon.

### Corrections de constats historiques
- La lecture actuelle de `firebase/firestore.rules` montre que `hasVerifiedEmail()` exige `request.auth.token.email_verified == true` et que les écritures des catalogues et parcours commerciaux concernés sont conditionnées à cette vérification.
- Le test émulateur des règles Firestore inclut des scénarios de vérification d'adresse e-mail. L'ancien constat de novembre disant que cette protection n'existait pas est donc dépassé pour les règles présentes sur cette branche. Il reste à vérifier que ces règles exactes sont déployées dans le projet Firebase réel.
- Le centre de notifications et la collection `notifications` sont désormais présents dans le code/règles observés ; les notifications visibles et leur réception réelle doivent encore être testées avec des comptes de préproduction.

### Protection des données — état précis
- `docs/PRIVACY_OPERATIONS.md` décrit la procédure de conception et ses décisions humaines encore requises.
- `docs/RGPD_DATA_INVENTORY.md` fournit une première cartographie des collections Firestore déclarées dans les règles, des sous-collections privées, des documents partagés, de Firebase Authentication et du stockage navigateur.
- Le code ne fournit pas encore un parcours complet d'export RGPD et de suppression de compte. Les règles interdisent actuellement la suppression du document racine `users/{uid}`; les sous-collections et documents partagés nécessitent un traitement explicite.
- L'inventaire doit être comparé au projet Firebase réel et aux fonctions Admin SDK avant de concevoir une suppression exhaustive. Les transactions, messages, avis, signalements et traces nécessaires à des obligations légales ou litiges ne doivent pas être effacés sans politique validée.

### Périmètre inchangé
- Aucun déploiement, aucune écriture Firestore réelle, aucun secret consulté, aucun changement de facturation ou de plan Firebase.
- Aucun paiement activé ; les fonctions Stripe et les déclencheurs historiques ne sont pas autorisés au déploiement.
- La branche `main` et le site public ne sont pas modifiés par cette revue.

**Décision :** les tests automatisés sont encourageants et les constats de sécurité e-mail ont été actualisés. DealHunter reste en préproduction : l'export/effacement RGPD, la validation des données réelles, les tests multi-comptes, les droits des sources et le cadre juridique restent des bloqueurs avant ouverture publique.


## Revue d'architecture complémentaire — cycle de compte, fonctions et paiements (11 décembre 2026)

Cette revue statique porte sur le code de la branche d'audit. Elle ne constitue pas un test de déploiement ni une inspection des données du projet Firebase réel.

### Constats vérifiés dans le dépôt

- **Compte / RGPD** : `auth.js` expose la connexion, la création, la réinitialisation du mot de passe, la vérification d'adresse et la déconnexion. Aucun parcours d'export ni de suppression de compte n'est raccordé à l'interface. La règle `users/{uid}` interdit la suppression du document parent ; les sous-collections ne sont pas supprimées automatiquement avec ce parent.
- **Notifications** : le code client charge `notifications` et écoute les événements de notification. Des déclencheurs et un batch de notification existent. Cela prouve la présence de code, pas la réception effective ni la bonne livraison de chaque événement en production.
- **Matching** : `firebase/functions/src/index.js` contient encore des déclencheurs historiques sur `seller_listings` et `buyer_requests`. Le batch planifié actuel travaille sur `publicOffers` et `publicNeeds`. Ne pas déployer toutes les fonctions du dossier sans isoler et valider les déclencheurs historiques.
- **Paiement** : `firebase/functions/package.json` déclare `src/index.js` comme point d'entrée. Le point d'entrée `src/index.js` importe effectivement `src/payments.js` via `Object.assign(exports, require("./payments.js"))` : les fonctions Stripe sont donc exportées et seraient incluses dans un déploiement de ce point d'entrée. En outre, le module Stripe attend `companies/{companyId}` et des champs tels que `sellerCompanyId` / `amountTotalCents`, alors que l'interface et les règles Firestore actuelles utilisent un modèle de vente fondé sur les UID et `totalAmount`. Une harmonisation de schéma est indispensable avant tout essai de paiement.
- **Vérification e-mail** : le code client et les règles Firestore appliquent déjà une vérification d'adresse pour les actions commerciales couvertes. Le parcours de bout en bout avec deux comptes réels reste à effectuer.

### Décisions de sécurité

1. Ne pas déployer les Cloud Functions en bloc : séparer les fonctions actives des déclencheurs historiques.
2. Ne pas activer ni connecter Stripe : aucun changement de facturation ou de plan Firebase n'est autorisé par cette revue.
3. Ne pas ajouter un bouton de suppression qui effacerait seulement le profil : cela laisserait des annonces, messages, transactions et références partagées.
4. Construire l'export et la suppression à partir d'une liste blanche explicite de collections/champs, avec pagination, réauthentification, idempotence et traitement des documents partagés.
5. Conserver les données de transactions, litiges et signalements uniquement selon une politique de conservation validée ; ne pas les supprimer aveuglément.

### Prochaine tranche de développement

- Export élargi JSON versionné et paginé préparé sur la branche d'audit ; les requêtes de lecture et les frontières d'accès sont couvertes par un test émulateur ajouté, dont la dernière exécution CI doit être vérifiée.
- Conception du workflow de suppression avec étapes, reprise après échec et neutralisation des données publiques documentée dans `docs/ACCOUNT_DELETION_DESIGN.md` ; aucune suppression destructive n'est implémentée.
- Effectuer la recette de l'export et de la suppression avec deux comptes fictifs, puis faire valider les documents partagés et la conservation.
- Réconcilier le schéma des ventes avant de toucher au paiement.

**État :** export élargi non exhaustif préparé sur la branche ; aucun export juridiquement exhaustif, effacement automatisé, déploiement de fonction ni paiement n'est déclaré livré.


### Rectification de revue — export du module Stripe (11 décembre 2026)

La lecture complète de `firebase/functions/src/index.js` confirme que le point d'entrée fait `Object.assign(exports, require("./payments.js"))`. La formulation antérieure indiquant que `payments.js` n'était pas importé était erronée et est remplacée ci-dessus. En conséquence, un déploiement du point d'entrée enregistrerait aussi les fonctions Stripe exportées par ce module. Cela renforce la consigne : ne pas déployer le paquet de fonctions en bloc. L'écart entre le schéma Stripe et le modèle de vente actuel demeure à résoudre. Aucun déploiement n'a été exécuté.

## Mise à jour de la branche d'audit — 11 décembre 2026

### Contrôles automatisés de la branche

- Branche contrôlée : `audit/actualisation-etat-2026-12-11`.
- Dernier commit contrôlé : `859e41314e047ff2ab8450682f17763c66a2dacf`.
- Workflow « Tests DealHunter » : succès (exécution 48684866056).
- Workflow « Tests des règles Firestore » : succès (exécution 48684866077).
- Pull request #34 : ouverte en brouillon, non fusionnée. Ces contrôles valident le commit de la branche, pas une mise en production.

### Corrections et ajouts conservés sur la branche

- Séparation des flux TED de publication canonique et de revue des signaux d'achat ; les signaux de revue restent explicitement non vérifiés.
- Inventaire technique initial des données personnelles, export élargi paginé et conception de suppression documentés sur la branche.
- Audit du chargement des fonctions Stripe : le point d'entrée exporte également le module de paiement via `Object.assign(exports, require("./payments.js"))`. Un déploiement global des fonctions pourrait donc exposer des fonctions de paiement, même si aucun parcours de paiement n'est activé dans l'interface.
- Incompatibilité de schéma toujours bloquante entre le module Stripe (modèle société / montants en centimes) et les documents `deals` actuels (UID / montants en unités monétaires). Aucun déploiement Stripe n'est autorisé par cette revue.
- Les déclencheurs historiques visant `seller_listings` et `buyer_requests` ne doivent pas être déployés tels quels pour le catalogue actuel.

### Limites restant ouvertes

- L'export élargi inclut les demandes, ventes, avis, vérifications, signalements déposés et notifications accessibles ; il ne comprend que les messages écrits par le compte et ses propres coordonnées partagées. Les messages et coordonnées des autres participants, les données navigateur, journaux, sauvegardes et prestataires externes restent exclus. Il n'est pas une réponse complète à une demande d'accès RGPD.
- La suppression de compte n'est pas implémentée. Elle exige une procédure serveur contrôlée, réauthentification, traitement des sous-collections, anonymisation des documents partagés, conservation limitée des preuves et reprise idempotente.
- Les règles et tests du dépôt ne prouvent pas à eux seuls que la configuration Firebase actuellement déployée est identique à la branche.
- Les tests automatisés ne remplacent pas un test de bout en bout avec deux comptes fictifs sur un environnement de préproduction.
- Les sources externes, licences, statuts de disponibilité et données d'entreprise restent à vérifier avant toute présentation comme offres confirmées.

### Périmètre de sécurité de cette mise à jour

Cette branche n'a pas été fusionnée. Aucun déploiement Firebase, aucune modification de facturation, aucun changement de données réelles et aucune activation de paiement n'ont été effectués. Conserver le plan Spark ; ne pas lancer de déploiement global des Cloud Functions.



### Export élargi des données — branche d'audit

Une deuxième version du bouton d'export a été préparée sur la branche isolée. Elle utilise des lectures paginées (200 documents par page) et étend le périmètre Firestore aux annonces produits/services, profils professionnels, demandes de mise en relation, transactions, suggestions, avis, demandes de vérification, signalements déposés et notifications. Pour les conversations acceptées, elle ne prend que les messages écrits par le compte et les coordonnées que celui-ci a lui-même partagées.

Ce travail n'est pas encore déclaré validé en production : les requêtes exactes doivent réussir les tests de règles Firestore et la recette sur deux comptes. Les messages des autres participants, leurs coordonnées, les journaux, les sauvegardes, les données navigateur et les prestataires externes restent exclus. L'export est donc élargi mais non exhaustif, et ne constitue pas à lui seul une attestation de conformité RGPD.

Un test émulateur a été ajouté pour les frontières de lecture et la pagination de plusieurs collections. Attendre la conclusion CI sur le HEAD final avant toute fusion.


## Vérification finale CI — 11 décembre 2026

- HEAD contrôlé : `df16684a55751f977a1e620a768612b70c130a0f`.
- Workflow « Tests DealHunter » : **succès**, exécution [48686130125](https://github.com/malkidef/DealHunter/actions/runs/48686130125). Les étapes Python, matching, contrôle des fonctions Firebase et vérification JavaScript ont toutes réussi.
- Workflow « Tests des règles Firestore » : **succès**, exécution [48686130134](https://github.com/malkidef/DealHunter/actions/runs/48686130134). Les étapes de parité entre `firestore.rules` et `firebase/firestore.rules`, d'installation et de tests dans l'émulateur ont réussi.
- PR [#34](https://github.com/malkidef/DealHunter/pull/34) : ouverte, en brouillon, non fusionnée.
- La CI verte confirme le résultat des tests automatisés sur ce commit. Elle ne confirme pas le fonctionnement du projet Firebase réel, la livraison des notifications, les tests multi-comptes en préproduction, ni la conformité juridique.

### État de livraison à ne pas surinterpréter

L'export élargi JSON est présent dans l'interface de la branche d'audit et couvert par les contrôles automatisés de règles ; il reste à tester manuellement sur deux comptes fictifs. Il est explicitement non exhaustif. La suppression de compte reste une conception documentée, pas une fonction livrée.

**Décision inchangée :** ne pas fusionner ni ouvrir publiquement sur la seule base de la CI. Conserver Firebase Spark ; ne pas déployer les Cloud Functions en bloc ; ne pas activer Stripe ni modifier la facturation. La recette multi-comptes, la revue des sources et des licences, les traitements RGPD et les validations juridiques restent nécessaires.


## Contrôle complémentaire des rôles de transaction — 11 décembre 2026

La revue du parcours commercial a identifié un cas à verrouiller : lors de la création d'une proposition, les deux UID pouvaient être les participants corrects tout en inversant les rôles vendeur/acheteur par rapport à la mise en relation acceptée. Les règles Firestore ont été renforcées pour exiger que `sellerUid` et `buyerUid` de la vente correspondent exactement aux rôles de la demande acceptée. Un test négatif couvre désormais l'inversion des rôles.

Les deux copies des règles (`firestore.rules` et `firebase/firestore.rules`) ont été resynchronisées. La nouvelle version doit encore obtenir un passage complet du workflow Firestore dans GitHub Actions avant que cette correction soit considérée comme validée. Aucun déploiement des règles n'a été effectué.


La création de proposition côté client utilise maintenant un identifiant déterministe par mise en relation et proposant, avec une transaction Firestore qui vérifie l'absence du document avant création. Cela évite de créer une seconde proposition identique lors d'une nouvelle tentative après une réponse réseau incertaine. Le parcours doit encore être validé en recette réelle à deux comptes.


## Renforcement supplémentaire des règles Firestore — 11 décembre 2026

- Les propositions de transaction doivent désormais utiliser l'identifiant déterministe `{requestId}_{proposerUid}`. Une seconde création sous un autre identifiant pour la même demande et le même proposant est refusée par les règles, même si le client contourne l'interface.
- Les règles de notification autorisent déjà uniquement le destinataire à modifier `readAt`. Les tests couvrent maintenant explicitement la réussite du destinataire et le refus d'un autre compte, y compris lorsqu'il tente de modifier une notification dont il est lui-même destinataire mais qui appartient à un autre document.
- Les deux copies des règles Firestore ont été synchronisées. Les nouveaux tests doivent encore réussir dans l'émulateur CI ; aucune règle n'a été déployée sur Firebase réel.


## Résultats CI après correction — 11 décembre 2026

Le HEAD `0aadb38c025ed6d2e0cd082c9a1e92e7082c9478` a été contrôlé après correction du test de transaction qui utilisait un identifiant incompatible avec la règle déterministe.

- Workflow « Tests des règles Firestore » : **succès**, exécution [48689371319](https://github.com/malkidef/DealHunter/actions/runs/48689371319). L'émulateur Firestore rapporte **23 tests réussis**.
- Workflow « Tests DealHunter » : **succès**, exécution [48689371311](https://github.com/malkidef/DealHunter/actions/runs/48689371311). Les journaux confirment **27 tests Python** et **73 tests JavaScript** réussis, sans échec.
- Total constaté sur ces deux workflows : **123 tests automatisés réussis**, sans échec. Ce total additionne les suites des deux workflows ; il ne constitue pas un test de bout en bout sur Firebase réel.
- La correction de test a conservé la règle de sécurité ; elle n'a pas affaibli les autorisations Firestore.
- Ticket de suivi créé : [Issue #35 — aligner le modèle Stripe sur les transactions actuelles](https://github.com/malkidef/DealHunter/issues/35). Le code Stripe attend des champs et statuts différents du modèle `deals` actuellement créé par `auth.js`.

**Périmètre inchangé :** PR #34 reste en brouillon et non fusionnée. Aucune modification de `main`, aucun déploiement, aucun paiement, aucune modification de facturation. Le code Stripe et les déclencheurs historiques ne doivent pas être déployés en bloc.


## Raccordement du matching au catalogue Firebase — 11 décembre 2026

La revue du parcours réel a mis en évidence que l'interface publie les annonces dans `publicOffers` et `publicNeeds`, alors que les déclencheurs de matching surveillaient les anciennes collections `seller_listings` et `buyer_requests`. Les documents de suggestion produits par l'ancien traitement n'avaient en outre pas les champs `participantUids`, `sellerUid` et `buyerUid` attendus par l'interface et les règles de lecture privée.

Corrections préparées sur la branche d'audit :
- déclencheurs Firestore reliés à `publicOffers/{listingId}` et `publicNeeds/{requestId}` ;
- adaptation des champs publics réels vers le modèle du moteur (propriétaire, produit, budget, unité, devise et localisation) ;
- suggestions écrites avec les deux UID participants, les noms d'entreprise, le produit et le score de compatibilité ;
- tests couvrant l'adaptation des annonces publiques, les candidats produits et les champs facultatifs de localisation/raison sociale.

## Paquet de fonctions Firebase autonome — 11 décembre 2026

La configuration `firebase.json` fixe `firebase/functions` comme racine du paquet Cloud Functions. Les imports de code placés hors de cette racine ne sont pas sûrs pour le déploiement. Le moteur produit et l'adaptateur Firestore ont donc été inclus sous `firebase/functions/src/lib/`. L'entrypoint et le batch de matching utilisent désormais ces modules internes au paquet.

Validation CI :
- [Tests DealHunter — 48690596133](https://github.com/malkidef/DealHunter/actions/runs/48690596133) : succès ; 27 tests Python et 75 tests JavaScript, 0 échec.
- [Tests des règles Firestore — 48690596017](https://github.com/malkidef/DealHunter/actions/runs/48690596017) : en cours lors de la rédaction de cette note.
- Les suites Firestore du commit précédent `c85fa2e` avaient réussi ; attendre néanmoins le résultat du HEAD final avant de déclarer la validation globale terminée.

Ces contrôles automatisés ne constituent pas une recette multi-comptes sur un projet Firebase réel. Aucun déploiement de fonctions ni de règles n'a été exécuté ; `main` reste inchangée, Stripe reste non exporté et aucune facturation n'a été modifiée.
