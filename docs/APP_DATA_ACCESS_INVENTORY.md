# Inventaire des accès aux données — application web

> Complément à `DATA_LIFECYCLE_IMPLEMENTATION_PLAN.md`. Analyse statique du fichier `auth.js` sur `main`. Les appels observés ne prouvent pas la présence de données en production.

## Accès par compte actuellement repérés

| Collection | Accès repéré dans `auth.js` | Clé d'association | Conséquence pour l'export/effacement |
|---|---|---|---|
| `users/{uid}` | Lecture et écriture du profil | UID dans le chemin | Exporter le profil ; fermeture Auth et suppression parent non disponibles actuellement |
| `users/{uid}/sellerOffers` | Lecture/écriture des annonces privées | UID dans le chemin | Parcourir explicitement tous les documents enfants |
| `users/{uid}/buyerNeeds` | Lecture/écriture des besoins privés | UID dans le chemin | Parcourir explicitement tous les documents enfants |
| `publicOffers` | Lecture catalogue, écriture et nettoyage des copies personnelles | `ownerUid` | Requête propriétaire nécessaire ; la synchronisation actuelle ne lit que les 500 premiers documents |
| `publicNeeds` | Lecture catalogue, écriture et nettoyage des copies personnelles | `ownerUid` | Même limite de 500 documents dans la synchronisation observée |
| `notifications` | Lecture des 50 plus récentes ; marquage lu | `recipientUid` | Export/effacement doit paginer au-delà de 50 |
| `matchRequests` | Lecture des demandes | `participantUids array-contains uid` | Exporter seulement les demandes du compte ; données bilatérales |
| `deals` | Lecture des transactions | `participantUids array-contains uid` | Préserver les données de l'autre partie et les éventuelles preuves de litige |
| `matches` | Lecture des suggestions | `participantUids array-contains uid` | Nettoyer les suggestions qui référencent le compte |
| `serviceMatchRequests` | Lecture des demandes de services | `participantUids array-contains uid` | Données bilatérales |
| `serviceMatchMessages` | Lecture par demande acceptée | `requestId` | Parcourir les demandes du compte puis leurs messages |
| `workMatchRequests` | Lecture des demandes emploi | `participantUids array-contains uid` | Données bilatérales |
| `workMatchMessages` | Lecture par demande acceptée | `requestId` | Parcourir les demandes du compte puis leurs messages |
| `matchContacts` | Lecture des deux fiches de contact par demande acceptée | ID composite `{requestId}_{uid}` | Reconstituer les IDs à partir des demandes du compte ; supprimer uniquement la fiche appartenant à l'UID |
| `matchMessages` | Lecture par demande acceptée | `requestId` | Parcourir les demandes du compte ; traiter chaque message selon l'auteur et les droits des deux parties |
| `dealReviews` | Lecture des avis émis et reçus | `reviewerUid` ou `subjectUid` | Exporter les deux catégories ; distinguer auteur et personne évaluée |
| `publicServiceOffers` | Lecture de fiches référencées par les suggestions | `ownerUid` dans le document | Dépublier les fiches possédées par l'utilisateur |
| `publicServiceRequests` | Lecture de fiches référencées par les suggestions | `ownerUid` dans le document | Dépublier les fiches possédées par l'utilisateur |
| `publicWorkerProfiles` | Lecture de profils candidats référencés | `ownerUid` | Dépublier les profils appartenant au compte |
| `publicWorkOpenings` | Lecture des offres employeur référencées | `ownerUid` | Dépublier les offres appartenant au compte |
| `verificationRequests` | Lecture de ses demandes ; lecture admin | `ownerUid` | Exporter les demandes personnelles ; retrait prévu par statut, pas d'effacement direct |
| `trustReports` | Lecture de ses signalements ; lecture admin | `reporterUid` | Exporter les signalements personnels sans exposer les données de tiers |

## Références et opérations supplémentaires repérées

- Les demandes classiques stockent `sellerUid`, `buyerUid`, `participantUids`, `requesterUid` et `recipientUid`.
- Les demandes de service stockent `providerUid`, `clientUid`, `participantUids`, `requesterUid` et `recipientUid`.
- Les demandes emploi stockent `candidateUid`, `employerUid`, `participantUids`, `requesterUid` et `recipientUid`.
- Les contacts sont écrits dans un document distinct par participant : `matchContacts/{requestId}_{uid}`.
- Les avis utilisent un identifiant déterministe `{dealId}_{uid}`.
- Les fonctions de suppression existantes pour une annonce retirent une fiche privée et sa copie publique ; elles ne constituent pas une suppression de compte.
- Les demandes de vérification peuvent être retirées avec le statut `withdrawn`. Les signalements sont conservés avec un statut de traitement.
- L'application charge certains catalogues avec une limite de 500 documents et les notifications avec une limite de 50. Ces limites sont des limites d'affichage/synchronisation, pas des garanties d'exhaustivité pour un export légal.

## Limites importantes de la cartographie

1. Les règles Firestore déclarent les collections, mais certaines écritures peuvent venir de workflows GitHub Actions, de scripts d'import ou de fonctions Admin et ne sont pas forcément visibles dans `auth.js`.
2. Les fonctions Firebase contiennent encore des déclencheurs historiques sur `seller_listings` et `buyer_requests`, ainsi que du code Stripe. Elles ne doivent pas être déployées dans le cadre de ce chantier.
3. Les journaux GitHub Actions, secrets, données de fournisseurs d'authentification, sauvegardes et systèmes externes ne sont pas couverts par une suppression Firestore côté navigateur.
4. La liste ne doit pas être présentée comme un export exhaustif tant que tous les scripts, workflows et écritures serveur n'ont pas été examinés.

## Conclusion technique

Un export fiable doit utiliser des requêtes paginées et des curseurs, et ne doit pas réutiliser les limites d'affichage actuelles. Les relations bilatérales exigent une projection par utilisateur qui retire ou masque ses propres coordonnées sans détruire la preuve utile à l'autre partie. Le chantier doit d'abord établir une matrice de propriété et de conservation par champ, avant de coder une suppression en masse.

## Statut de l'analyse statique

- [x] Accès et filtres de compte repérés dans `auth.js`.
- [x] Limites de pagination visibles (50 notifications, 500 éléments catalogue).
- [x] IDs composites des contacts et avis identifiés.
- [ ] Examiner tous les autres modules JS, scripts, workflows et fonctions Admin.
- [ ] Confirmer les indexes requis pour les requêtes paginées.
- [ ] Définir les champs exacts exportables et les champs partagés/anonymisables.
