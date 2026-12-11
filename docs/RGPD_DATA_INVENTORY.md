# Inventaire technique des données personnelles — DealHunter

> État du dépôt observé le 11 décembre 2026 sur la branche `audit/actualisation-etat-2026-12-11`. Cet inventaire est une cartographie technique de départ, pas une preuve de conformité RGPD ni une politique de conservation validée. Les collections réellement présentes dans le projet Firebase doivent encore être comparées à cette cartographie.

## 1. Périmètre observé

Les règles Firestore du dépôt déclarent les collections suivantes. Les champs exacts peuvent évoluer ; les règles et le code doivent être relus ensemble à chaque changement.

| Collection / chemin | Identifiant de rattachement observé | Nature et précautions |
|---|---|---|
| `users/{uid}` | ID du document = UID | Profil de compte ; contient notamment UID, email, nom affiché et éventuellement espace entreprise/téléphone. Suppression du parent non suffisante pour ses sous-collections. |
| `users/{uid}/sellerOffers/{id}` | UID dans le chemin | Annonces privées du vendeur. |
| `users/{uid}/buyerNeeds/{id}` | UID dans le chemin | Besoins privés de l'acheteur. |
| `publicOffers/{id}` | `ownerUid` | Copie publique d'une offre ; retirer seulement les documents dont le propriétaire est le compte concerné. |
| `publicNeeds/{id}` | `ownerUid` | Copie publique d'un besoin ; retirer seulement les documents dont le propriétaire est le compte concerné. |
| `matchRequests/{id}` | `participantUids`, requester/recipient, seller/buyer UID | Demande partagée entre deux comptes ; ne pas supprimer aveuglément les données de l'autre participant. |
| `matchMessages/{id}` | `requestId`, `senderUid` | Messages d'une demande acceptée ; les droits des deux participants et les éventuelles preuves de litige doivent être traités. |
| `deals/{id}` | `participantUids`, seller/buyer UID | Données commerciales/transactionnelles ; conservation à arbitrer selon obligations et litiges. |
| `dealReviews/{id}` | reviewer/subject UID (code client) | Avis concernant deux comptes ; minimiser et préserver l'équité des deux parties. |
| `matchContacts/{id}` | participants (code client) | Coordonnées partagées après consentement ; données particulièrement privées. |
| `matches/{id}` | `participantUids` | Suggestion de matching calculée côté serveur ; supprimer/neutraliser les références au compte et empêcher leur recréation. |
| `publicServiceOffers/{id}` | `ownerUid` | Offre de service publiée. |
| `publicServiceRequests/{id}` | `ownerUid` | Demande de service publiée. |
| `serviceMatchRequests/{id}` | `participantUids`, requester/recipient UID | Mise en relation de services ; donnée partagée. |
| `serviceMatchMessages/{id}` | `requestId`, `senderUid` | Messages de service ; données partagées. |
| `publicWorkerProfiles/{id}` | `ownerUid` | Profil public de candidat ; peut contenir des informations professionnelles personnelles. |
| `publicWorkOpenings/{id}` | `ownerUid` | Offre d'emploi publiée par un employeur. |
| `workMatchRequests/{id}` | `participantUids`, candidate/employer UID | Mise en relation candidat/employeur ; données partagées. |
| `workMatchMessages/{id}` | `requestId`, `senderUid` | Messages candidat/employeur ; données partagées. |
| `verificationRequests/{id}` | `ownerUid` | Demande de vérification ; les preuves sont actuellement décrites comme des libellés et URL publiques, pas des pièces d'identité à téléverser. |
| `trustReports/{id}` | `reporterUid` + cible référencée | Signalement privé ; peut être nécessaire à la prévention de fraude ou au traitement d'un litige. |
| `notifications/{id}` | `recipientUid` | Notification privée ; suppression autorisée au destinataire. |

## 2. Données hors collections Firestore

- Firebase Authentication : UID, email, fournisseurs de connexion et métadonnées de compte. La suppression d'un document Firestore ne supprime pas l'utilisateur Authentication.
- Stockage local navigateur : le README signale des données de démonstration, un registre de sources, des imports en attente et des caches dans `localStorage`. Un export Firestore seul ne serait donc pas un export complet de toutes les données éventuellement conservées côté navigateur.
- Git et fichiers de flux publics : les instantanés d'annonces externes ne doivent pas être confondus avec les données personnelles du compte. Les journaux Git et Actions peuvent conserver des traces techniques ; politique et durée à examiner.
- Fournisseurs et sauvegardes : inventaire réel, lieux de traitement, sous-traitants, transferts et cycles de purge à confirmer dans les consoles et contrats.

## 3. Règles de conception pour l'export

1. Authentifier le compte et vérifier que l'utilisateur demande ses propres données.
2. Exporter le profil et les sous-collections privées du chemin `users/{uid}`.
3. Rechercher les documents des collections publiques par leur champ propriétaire exact, puis ne restituer que les documents appartenant au compte.
4. Pour les documents partagés, ne jamais inclure les données privées de l'autre participant. Définir une projection explicite des champs propres au demandeur et une politique pour les messages qu'il a écrits.
5. Paginer les lectures ; ne pas supposer que les limites d'une requête couvrent tout l'historique.
6. Inclure un manifeste précisant collections consultées, limites, date d'export et catégories non couvertes.
7. Ne jamais présenter un export partiel comme exhaustif. Inclure séparément les données locales seulement si elles sont lisibles et exportables de manière sûre.

## 4. Règles de conception pour la suppression

- Réauthentification récente et confirmation explicite requises avant toute suppression.
- Traiter d'abord les annonces publiques et profils publics appartenant au compte afin de couper leur exposition.
- Parcourir les sous-collections privées explicitement : supprimer le document parent ne les efface pas automatiquement.
- Ne pas supprimer un document partagé appartenant aussi à un autre utilisateur. Prévoir anonymisation, masquage de l'auteur ou conservation restreinte selon une politique validée.
- Isoler les transactions, avis, signalements et preuves susceptibles de devoir être conservés ; la décision de conservation doit être documentée, limitée et accessible uniquement aux personnes habilitées.
- Supprimer l'utilisateur Firebase Authentication seulement après réussite des étapes nécessaires ; prévoir reprise/idempotence si le processus échoue au milieu.
- Les déclencheurs Admin SDK, caches, exports, sauvegardes et systèmes tiers doivent être intégrés à la procédure avant de promettre une suppression globale.

## 5. Lacunes et validations requises

- Confirmer l'ensemble des collections et sous-collections effectivement utilisées dans le projet Firebase réel, y compris les éventuelles collections créées uniquement par des fonctions Admin SDK.
- Cartographier précisément les champs personnels de chaque document, y compris les champs ajoutés dynamiquement.
- Examiner les journaux Firebase/Google, GitHub Actions, email et futurs fournisseurs.
- Définir finalités, bases légales, durées de conservation, exceptions, responsable de traitement et canal de contact.
- Faire valider les règles de conservation des transactions, avis, messages et signalements par un conseil compétent.
- Ajouter des tests émulateur pour export propriétaire/tiers, pagination, documents partagés, sous-collections, réauthentification et suppression interrompue.
- Effectuer un test de bout en bout avec comptes fictifs isolés avant tout déploiement.

## 6. État de livraison

- [x] Première cartographie des collections déclarées dans les règles Firestore du dépôt.
- [x] Repérage des données Auth et du stockage navigateur mentionnés dans le README/code.
- [ ] Inventaire confirmé sur le projet Firebase réel et dans toutes les fonctions Admin SDK.
- [x] Export élargi versionné et paginé préparé dans l'interface : profil, sous-collections privées, annonces produits/services, profils professionnels, demandes de mise en relation, transactions, suggestions, avis, vérifications, signalements déposés et notifications. Pour les conversations acceptées, seuls les messages écrits par le compte et ses propres coordonnées partagées sont inclus.
- [ ] Tests émulateur complets et recette multi-comptes de l'export élargi sur le HEAD final.
- [x] Conception de suppression/anonymisation documentée dans [ACCOUNT_DELETION_DESIGN.md](ACCOUNT_DELETION_DESIGN.md) ; implémentation, validation juridique et tests restent à faire.
- [ ] Politique de conservation et informations légales validées.
- [ ] Déploiement et test réel après autorisation explicite.

**Conclusion :** l'export est élargi mais non exhaustif. Les messages des autres participants, leurs coordonnées, les données navigateur, journaux, sauvegardes et prestataires externes restent exclus. Aucune suppression de données réelles ni modification du projet Firebase n'a été effectuée.


## 7. Export élargi ajouté sur la branche d'audit

Le bouton « Exporter mes données (export élargi) » est disponible uniquement lorsqu'un utilisateur est connecté. Il télécharge localement un JSON versionné avec pagination par lots de 200 documents. Le périmètre couvre le profil, les sous-collections privées vendeur/acheteur, les annonces produits/services et profils professionnels possédés, les demandes de mise en relation auxquelles le compte participe, les transactions, suggestions, avis donnés/reçus, demandes de vérification, signalements déposés et notifications reçues.

Pour les conversations acceptées, l'export contient uniquement les messages écrits par le compte et les coordonnées que celui-ci a lui-même partagées. Les messages des autres participants, les coordonnées de l'autre participant, les données navigateur, journaux, sauvegardes, prestataires et données hors inventaire restent exclus. Les requêtes Firestore exactes doivent réussir les tests de règles et la recette multi-comptes ; une demande d'accès peut nécessiter une revue humaine pour protéger les droits de tiers.


La conception de fermeture de compte est détaillée dans [docs/ACCOUNT_DELETION_DESIGN.md](ACCOUNT_DELETION_DESIGN.md). Elle n'active aucune suppression et impose une exécution serveur idempotente, une revue des données partagées et le maintien du plan Firebase autorisé.
