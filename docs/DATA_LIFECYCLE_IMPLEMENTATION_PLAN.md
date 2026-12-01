# Plan technique — cycle de vie des données personnelles

> Document de conception créé sur la branche `privacy/data-lifecycle-design`. Ce document n'implémente aucune suppression et ne constitue pas une politique juridique définitive. Aucun compte ni document Firebase n'est modifié.

## Périmètre observé dans `firestore.rules`

Le fichier de règles audité contient les chemins suivants. Cette liste décrit les chemins déclarés dans les règles, pas une preuve que toutes les collections existent en production ni un inventaire exhaustif des journaux externes.

| Chemin Firestore | Nature probable | Traitement à concevoir |
|---|---|---|
| `users/{userId}` | Profil privé | Export propriétaire ; suppression après traitement des dépendances |
| `users/{userId}/sellerOffers/{offerId}` | Sous-collection d'offres privées | Export propriétaire ; suppression explicite des documents enfants |
| `users/{userId}/buyerNeeds/{needId}` | Sous-collection de besoins privés | Export propriétaire ; suppression explicite des documents enfants |
| `publicOffers/{offerId}` | Offres publiées | Retirer seulement si `ownerUid` correspond au compte |
| `publicNeeds/{needId}` | Besoins publiés | Retirer seulement si `ownerUid` correspond au compte |
| `matchRequests/{requestId}` | Demandes bilatérales | Préserver les droits et données nécessaires de l'autre participant ; anonymisation à définir |
| `matchMessages/{messageId}` | Messages privés | Ne pas supprimer unilatéralement le contenu de l'autre participant sans règle de conservation décidée |
| `deals/{dealId}` | Transactions | Mettre en attente si litige ou obligation de conservation ; anonymiser lorsque juridiquement validé |
| `dealReviews/{reviewId}` | Avis | Retirer/anonymiser l'identifiant selon les droits des parties et la politique d'avis |
| `matchContacts/{contactId}` | Coordonnées échangées | Retirer les coordonnées du compte demandeur et contrôler les copies |
| `publicServiceOffers/{offerId}` | Offres de services | Retirer si le propriétaire correspond |
| `publicServiceRequests/{requestId}` | Demandes de services | Retirer si le propriétaire correspond |
| `serviceMatchRequests/{requestId}` | Mises en relation services | Traitement bilatéral ; préserver les droits de l'autre partie |
| `serviceMatchMessages/{messageId}` | Messages services | Traitement bilatéral ; conservation à définir |
| `publicWorkerProfiles/{profileId}` | Profils travailleurs publics | Dépublier immédiatement si lié au compte |
| `publicWorkOpenings/{openingId}` | Offres d'emploi publiques | Dépublier si propriétaire/employeur lié au compte |
| `workMatchRequests/{requestId}` | Mises en relation emploi | Traitement bilatéral ; conservation à définir |
| `workMatchMessages/{messageId}` | Messages emploi | Traitement bilatéral ; conservation à définir |
| `verificationRequests/{verificationId}` | Demandes de vérification | Restreindre ; conserver uniquement si justification documentée |
| `trustReports/{reportId}` | Signalements de confiance | Restreindre ; préserver les éléments nécessaires à la prévention des abus |
| `notifications/{notificationId}` | Notifications privées | Supprimer celles du destinataire après export si demandé |
| `matches/{matchId}` | Suggestions de matching | Supprimer ou recalculer les suggestions qui référencent le compte |

## Points de sécurité confirmés

- Les règles Firestore interdisent actuellement la suppression directe du document parent `users/{userId}`.
- La suppression d'un document Firestore parent ne supprime pas automatiquement ses sous-collections.
- Les annonces publiques sont liées à un propriétaire par `ownerUid` ; le nettoyage doit vérifier cette propriété avant toute suppression.
- Les demandes, messages et transactions sont bilatéraux : une suppression de compte ne doit pas effacer arbitrairement les données ou droits d'un autre participant.
- Les règles Firestore ne remplacent pas une procédure serveur de suppression de compte Firebase Authentication.
- L'application actuelle ne présente pas de parcours utilisateur de suppression de compte.

## Architecture recommandée avant implémentation

1. **Demande authentifiée** : l'utilisateur connecté ouvre une demande d'export ou d'effacement. Réauthentification récente requise pour l'effacement Auth.
2. **Inventaire par UID** : requêtes paginées et strictement filtrées par propriétaire, participant ou destinataire. Ne jamais exporter les documents privés d'un tiers.
3. **Export** : produire un fichier JSON lisible, indiquer les catégories absentes ou non exportables, et séparer les données personnelles des contenus partagés.
4. **Préparation de suppression** : dépublier d'abord les annonces et profils publics du demandeur ; empêcher de nouvelles interactions avec le compte en cours de fermeture.
5. **Traitement des dépendances** : parcourir explicitement les sous-collections et références ; ne pas supposer qu'un effacement parent suffit.
6. **Exceptions documentées** : mettre en quarantaine les transactions en litige et les éléments soumis à conservation ; définir une durée et un accès restreint validés juridiquement.
7. **Exécution reprenable** : lots limités, curseurs de progression, opérations idempotentes, reprise après échec et résultat vérifiable.
8. **Suppression Auth en dernier** : supprimer le compte Firebase Authentication uniquement après succès des étapes nécessaires ou après décision documentée de conservation.
9. **Preuve minimale** : conserver uniquement un identifiant de demande, dates, catégories traitées et résultat, sans recopier les données effacées.

## Choix d'implémentation compatibles avec les contraintes actuelles

- Ne pas introduire de Cloud Functions payantes ni imposer le passage au plan Blaze.
- Ne pas placer de clé Admin SDK dans le navigateur ou dans le dépôt.
- Une suppression complète de toutes les collections et de tous les systèmes ne peut pas être garantie par le seul client web avec les règles actuelles. Il faut d'abord décider d'un mécanisme sécurisé compatible avec Spark et tester ses limites.
- Tant que ce mécanisme n'est pas validé, fournir un parcours de demande assistée et une procédure manuelle documentée est plus sûr qu'un bouton d'effacement partiel.
- Aucun déploiement, aucune suppression réelle et aucune modification de `main` dans cette phase.

## Tests d'acceptation à écrire

- Un utilisateur ne peut exporter que ses propres données.
- Un utilisateur ne peut pas effacer les annonces publiques d'un autre propriétaire.
- Les messages et transactions bilatéraux ne sont pas supprimés au détriment de l'autre participant.
- Les sous-collections sont effectivement parcourues et leur traitement vérifié.
- Un compte avec transaction litigieuse est placé en attente de revue.
- Une interruption au milieu du processus peut être reprise sans double effet.
- Le compte Auth n'est pas supprimé avant la fin des étapes nécessaires.
- Les opérations refusées par les règles Firestore échouent de manière sûre.

## Statut

- [x] Cartographie initiale des chemins présents dans les règles Firestore.
- [x] Identification des sous-collections connues.
- [x] Identification du blocage de suppression du profil parent.
- [ ] Cartographie des lectures/écritures applicatives et des références croisées dans tout le dépôt.
- [ ] Choix d'une architecture d'effacement compatible avec Firebase Spark.
- [ ] Export JSON paginé et tests de confidentialité.
- [ ] Parcours de demande d'effacement et tests d'idempotence.
- [ ] Validation juridique des durées et exceptions.
