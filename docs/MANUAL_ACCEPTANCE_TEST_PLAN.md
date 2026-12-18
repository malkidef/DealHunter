# Plan de recette manuelle — DealHunter

> Document de préparation uniquement. À exécuter sur un environnement de préproduction avec comptes et données fictifs. Ne pas utiliser de données personnelles réelles.

## Conditions préalables

- [ ] Confirmer que l'environnement testé est bien la préproduction et relever le commit du code.
- [ ] Vérifier que les règles et index Firestore testés correspondent exactement à la version déployée sur cet environnement.
- [ ] Utiliser deux comptes fictifs distincts (vendeur A et acheteur B), avec adresses de test et e-mails vérifiés.
- [ ] Vérifier que les comptes et documents de test peuvent être supprimés après la recette.
- [ ] Ne pas activer Stripe, les paiements, les Cloud Functions historiques ou un service payant pour cette recette.

## Parcours compte et authentification

- [ ] Créer un compte avec e-mail/mot de passe.
- [ ] Vérifier la réception et le fonctionnement du lien de vérification.
- [ ] Vérifier qu'un compte non vérifié ne peut pas publier ni initier une action commerciale.
- [ ] Vérifier la connexion et la déconnexion.
- [ ] Vérifier la réinitialisation du mot de passe.
- [ ] Vérifier les états d'erreur lorsque l'e-mail de vérification ou le réseau est indisponible.
- [ ] Vérifier Google et Apple uniquement si ces fournisseurs sont réellement configurés dans Firebase ; sinon les marquer « non testés », sans simuler un succès.

## Catalogue produits et matching

- [ ] Publier une offre fictive avec le compte A.
- [ ] Vérifier que l'offre apparaît dans son espace privé et dans le catalogue partagé.
- [ ] Publier un besoin compatible avec le compte B.
- [ ] Vérifier que le moteur crée une suggestion cohérente et que les deux comptes voient uniquement les informations prévues.
- [ ] Modifier l'offre et vérifier la synchronisation privé/public.
- [ ] Retirer l'offre et vérifier qu'elle n'apparaît plus dans le catalogue.
- [ ] Tenter de modifier ou supprimer l'offre de A avec le compte B : l'accès doit être refusé.
- [ ] Tester quantité, prix, unité, devise, pays, localisation et champs invalides.

## Consentement et échanges

- [ ] Depuis un compte, créer une demande de mise en relation vers l'autre.
- [ ] Vérifier que seul le destinataire peut accepter ou refuser.
- [ ] Vérifier qu'une demande refusée n'ouvre pas la messagerie.
- [ ] Après acceptation, vérifier que les deux participants peuvent lire et envoyer des messages.
- [ ] Vérifier qu'un troisième compte ne peut ni lire ni écrire ces messages.
- [ ] Vérifier que les coordonnées ne sont jamais révélées avant l'action explicite prévue par le produit.

## Accord commercial et avis

- [ ] Créer une proposition fictive après acceptation de la mise en relation.
- [ ] Répéter l'envoi après une réponse réseau incertaine et vérifier qu'aucune proposition en double n'est créée pour le même compte.
- [ ] Vérifier que seul le destinataire peut l'accepter.
- [ ] Vérifier que le statut ne devient « terminé » qu'après les deux confirmations indépendantes.
- [ ] Vérifier qu'un seul participant ne peut pas confirmer à la place de l'autre.
- [ ] Vérifier que les avis ne sont possibles qu'après une transaction terminée et qu'un utilisateur ne peut pas s'évaluer lui-même.
- [ ] Vérifier que la commission de 5 % reste indicative et qu'aucun paiement ou encaissement ne se déclenche.

## Services et marché du travail

- [ ] Publier une offre et une demande de service fictives.
- [ ] Vérifier le matching et les restrictions de propriété.
- [ ] Publier un profil candidat avec consentement explicite et une offre d'emploi fictive.
- [ ] Vérifier la distinction emploi salarié / mission indépendante.
- [ ] Vérifier qu'aucune coordonnée privée n'est publiée automatiquement.
- [ ] Vérifier le consentement bilatéral avant les échanges.

## Notifications, modération et sécurité

- [ ] Vérifier les notifications reçues par leur seul destinataire.
- [ ] Vérifier qu'un utilisateur ne peut pas marquer comme lue la notification d'un autre.
- [ ] Vérifier que le destinataire peut marquer sa notification comme lue et qu'un tiers ne peut modifier ni lire celle-ci.
- [ ] Tenter de créer deux propositions pour une même demande avec le même compte, y compris en changeant manuellement l'identifiant Firestore : la règle doit refuser le doublon.
- [ ] Tester signalement, traitement par un modérateur habilité et traçabilité.
- [ ] Vérifier que les rôles de modération ne peuvent pas être attribués depuis l'interface utilisateur.
- [ ] Vérifier les refus d'accès, les erreurs réseau et la possibilité de réessayer sans créer de doublons.

## Protection des données

- [ ] Vérifier que l'export élargi JSON est téléchargeable uniquement par un compte connecté.
- [ ] Vérifier que l'export contient uniquement les données appartenant au compte demandeur.
- [ ] Vérifier que l’export pagine au-delà de 200 documents sans doublons ni omission.
- [ ] Vérifier les demandes de mise en relation et ventes accessibles uniquement aux participants.
- [ ] Vérifier que seuls les messages écrits par le compte et ses propres coordonnées sont inclus.
- [ ] Vérifier les avis donnés/reçus, vérifications, signalements déposés et notifications.
- [ ] Vérifier que le manifeste indique clairement les catégories exclues et les limites.
- [ ] Ne pas considérer cet export élargi comme un export RGPD exhaustif.
- [ ] Tester séparément les demandes d'accès, rectification et effacement avec une procédure validée.
- [ ] Ne pas tester de suppression globale tant que le traitement des documents partagés, des transactions et des sauvegardes n'est pas validé.

## Sources externes

- [ ] Vérifier la fraîcheur, la provenance, l'identifiant et le lien officiel de chaque annonce importée.
- [ ] Confirmer qu'une enchère ou un avis de marché n'est pas affiché comme stock immédiatement disponible.
- [ ] Vérifier le statut « à contrôler / non vérifié » pour toute donnée qui n'a pas été confirmée humainement.
- [ ] Contrôler les droits de réutilisation et les conditions de chaque source avant publication commerciale.

## Critères de sortie

- [ ] Tous les tests critiques réussissent sur deux comptes fictifs.
- [ ] Aucun accès inter-compte non autorisé n'est possible.
- [ ] Les échecs et tentatives répétées ne créent pas de doublons ni d'états incohérents.
- [ ] Les limites fonctionnelles et les sources non vérifiées sont visibles dans l'interface.
- [ ] Les tests sont consignés avec commit, date, environnement et résultat.
- [ ] Les blocages juridiques, sécurité, protection des données et configuration réelle sont levés avant ouverture publique.

**Règle de décision :** une case non testée n'est pas considérée comme validée. Un succès CI n'est pas une preuve de recette utilisateur réelle.
