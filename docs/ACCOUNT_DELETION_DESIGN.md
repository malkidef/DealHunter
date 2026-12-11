# Conception de la suppression et de l'anonymisation d'un compte

> Spécification de sécurité uniquement. Aucun bouton de suppression ni traitement destructif n'est activé par ce document. Toute implémentation exige une revue des règles, des obligations de conservation et un environnement de test.

## Objectifs

- Permettre à un utilisateur authentifié de demander la fermeture de son compte.
- Retirer rapidement les profils et annonces publics qu'il contrôle.
- Ne pas effacer les preuves ou données partagées appartenant également à d'autres personnes.
- Rendre le traitement reprenable après une panne, sans supprimer deux fois ni laisser un compte dans un état incohérent.
- Supprimer l'identité Firebase Authentication à la fin, et non au début.

## États proposés

1. `requested` : demande créée par le titulaire après réauthentification récente et confirmation explicite.
2. `queued` : demande acceptée par le service, sans suppression encore déclarée terminée.
3. `processing` : un worker traite les étapes avec un journal d'avancement.
4. `blocked_review` : une donnée partagée, un litige ou une règle de conservation exige une revue humaine.
5. `completed` : les étapes prévues sont terminées et le résultat est enregistré.
6. `failed_retryable` : erreur technique ; le traitement peut reprendre à la dernière étape validée.

Ne jamais présenter `requested`, `queued` ou `processing` comme une suppression accomplie.

## Séquence proposée

### A. Vérification et protection immédiate

- Exiger une session valide, une réauthentification récente et une confirmation explicite.
- Créer une demande avec UID, date, version du processus et identifiant d'idempotence.
- Refuser les doublons actifs et conserver une trace minimale de la demande.
- Retirer ou désactiver les annonces et profils publics détenus par le compte ; ne pas toucher aux fiches d'un autre propriétaire.
- Marquer le compte comme en fermeture afin d'empêcher de nouvelles publications, demandes, messages et transactions.

### B. Données privées

- Parcourir explicitement `users/{uid}/sellerOffers` et `users/{uid}/buyerNeeds` ; supprimer chaque document puis le profil parent.
- Retirer les annonces possédées dans `publicOffers`, `publicNeeds`, `publicServiceOffers`, `publicServiceRequests`, `publicWorkerProfiles` et `publicWorkOpenings`.
- Supprimer les notifications du compte et les suggestions de matching qui le concernent, après vérification des règles métier.
- Supprimer les demandes de vérification appartenant au compte après examen des obligations de preuve et de conservation.

### C. Documents partagés

- Ne jamais supprimer une demande de mise en relation entière si l'autre participant conserve des droits ou si elle constitue une preuve d'échange.
- Neutraliser les identifiants de l'utilisateur dans les demandes, messages, coordonnées et avis selon une politique validée ; masquer ou remplacer l'auteur sans réécrire le contenu d'un tiers.
- Supprimer les coordonnées personnelles partagées par le compte et retirer les coordonnées qu'il a reçues si leur conservation n'est plus nécessaire.
- Conserver les transactions, avis, signalements et pièces de litige uniquement dans la mesure autorisée par une politique documentée ; restreindre fortement leur accès.
- Ne jamais modifier les statuts commerciaux ou l'historique de paiement au seul motif qu'un compte est fermé.

### D. Identité et clôture

- Vérifier que toutes les étapes sont terminées ou explicitement mises en attente de revue.
- Révoquer les sessions et supprimer l'utilisateur Firebase Authentication en dernier.
- Conserver uniquement un reçu technique minimal, sans recopier inutilement les données supprimées.
- Définir séparément la durée de purge des sauvegardes et journaux chez chaque prestataire.

## Idempotence et reprise

Chaque étape doit être indépendante et répétable. Stocker un indicateur d'étape, le nombre de documents traités et les erreurs techniques, sans journaliser le contenu privé. Une reprise ne doit jamais recréer une annonce, une identité ou une conversation. Les lots doivent être bornés et paginés.

## Tests obligatoires avant production

- Demande refusée si l'utilisateur n'est pas réauthentifié ou ne confirme pas.
- Un utilisateur ne peut pas demander la suppression d'un autre UID.
- Un compte en fermeture ne peut plus publier ni envoyer de message.
- Les annonces publiques sont retirées uniquement si `ownerUid` correspond.
- Les sous-collections privées sont réellement parcourues ; supprimer le parent seul est insuffisant.
- Les documents partagés restent accessibles à l'autre participant selon la politique approuvée.
- Les messages de l'utilisateur sont neutralisés ou supprimés conformément à la politique ; les messages du tiers ne sont pas altérés arbitrairement.
- Les transactions et signalements conservés ont une justification, une durée et des accès restreints.
- Une panne après chaque étape permet une reprise sans doublon ni perte de traçabilité.
- La suppression Firebase Auth n'intervient qu'après le succès des étapes nécessaires.

## Décisions bloquantes

- Définir le responsable du traitement, les bases légales, les durées de conservation et les exceptions.
- Faire valider le traitement des transactions, avis, messages, signalements et preuves de litige.
- Confirmer les services et journaux réellement utilisés, y compris les sauvegardes et fournisseurs d'e-mail.
- Choisir une exécution serveur compatible avec le plan Firebase autorisé. Ne pas modifier le plan Spark, activer la facturation ou déployer de Cloud Functions sans décision explicite.
- Tester avec deux comptes fictifs sur un environnement isolé avant toute activation.

**État :** conception rédigée ; implémentation non commencée ; aucune donnée réelle supprimée.
