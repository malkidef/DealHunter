# Inventaire des traitements serveur et workflows

> Analyse statique de `.github/workflows/`, `scripts/` et `firebase/functions/src/` sur `main`. Les traitements programmés peuvent écrire dans Firebase ou dans le dépôt. Ce document ne vérifie pas leur état d'exécution à l'instant présent et ne lit aucune donnée de production ni aucun secret.

## 1. Workflows et destinations

| Workflow | Déclenchement déclaré | Accès / sortie | Effet à prendre en compte |
|---|---|---|---|
| `collect-boamp.yml` | Quotidien + manuel | BOAMP public → `data/boamp-buyer-opportunities.json` | Commit/push dans le dépôt |
| `collect-bodacc.yml` | Quotidien + manuel | BODACC public → `data/bodacc-business-sales.json` | Tests puis commit/push |
| `collect-ted.yml` | Quotidien + manuel | TED public → `data/ted-buyer-opportunities.json` | Commit/push |
| `gsa-auctions-manual.yml` | Tous les 2 jours + manuel | Secret `GSA_API_KEY`; sortie publique `data/gsa-auctions.json`; artifact de revue 14 jours | Commit/push + artifact |
| `sam-opportunities.yml` | Tous les 2 jours + manuel | Secret `SAM_API_KEY`; sortie publique `data/sam-buyer-opportunities.json`; artifact 14 jours | Commit/push + artifact |
| `ted-procurement.yml` | Tous les 2 jours + manuel | TED → `data/ted-buyer-opportunities.json`; artifact 14 jours | Commit/push + artifact |
| `matching-batch.yml` | Toutes les 15 minutes + manuel | Secret compte de service Firebase | Lit `publicOffers` et `publicNeeds`, crée des documents `matches` |
| `notification-batch.yml` | Toutes les 5 minutes + manuel ; push sur changements du worker | Secret compte de service Firebase | Lit les demandes/messages métier, écrit `notifications` et checkpoint `systemJobs/notificationWorker` |
| `deploy-firestore.yml` | Manuel uniquement, avec saisie exacte du projet | Secret `FIREBASE_SERVICE_ACCOUNT` | Déploie les règles et index Firestore en production ; ce workflow est une opération sensible, pas un simple test |
| `firestore-rules-tests.yml` / `tests.yml` | Tests CI | Émulateur et tests du dépôt | Pas de déploiement de données de production identifié dans leur définition |

Les workflows de collecte ont `contents: write` et publient des fichiers JSON dans le dépôt. Comme le dépôt est public, les données de ces flux sont accessibles publiquement. Les collecteurs sont alimentés par des sources publiques officielles ; cela n'exclut pas que des avis contiennent des coordonnées professionnelles de personnes physiques. Les champs exportés doivent être vérifiés avant d'élargir la diffusion.

## 2. Collections serveur supplémentaires

En plus des chemins déjà recensés dans les règles et dans `auth.js`, les modules serveur font référence aux collections / sous-collections suivantes :

| Chemin | Usage observé | Conséquence pour l'inventaire |
|---|---|---|
| `systemJobs/notificationWorker` | Checkpoint du worker de notifications | Métadonnées de traitement serveur ; pas un profil utilisateur |
| `companies/{companyId}` | Profil société lu et mis à jour par le module de paiement | Définir le lien société ↔ UID et les données de société à exporter |
| `deals/{dealId}/disputes/{disputeId}` | Dossiers de litige liés aux transactions | Données potentiellement sensibles ; conservation et accès restreint à définir |
| `processed_stripe_events/{eventId}` | Idempotence des webhooks Stripe | Journal technique pouvant contenir des identifiants Stripe ; politique de rétention nécessaire |

Le worker de matching écrit aussi dans `matches`, avec des champs `sellerUid`, `buyerUid` et `participantUids` alimentés par les identifiants société issus des adaptateurs. Il faut vérifier que ces valeurs sont bien des UID Firebase et non des identifiants de société avant d'utiliser ces champs comme clé de propriété dans un export ou une suppression.

## 3. Module de paiement — code présent, état de production non vérifié

`firebase/functions/src/payments.js` contient des opérations Stripe de création de compte Connect, liens d'onboarding, Checkout, remboursements, transferts, litiges et webhooks. Il référence notamment `companies`, `deals`, `deals/{id}/disputes` et `processed_stripe_events`.

La présence du code ne prouve ni que les Cloud Functions sont déployées, ni que les secrets Stripe sont configurés, ni qu'un paiement a été exécuté. Le workflow `deploy-firestore.yml` ne déploie que les règles et index Firestore. Aucune opération Stripe n'a été exécutée dans cet audit. Conserver Stripe hors du périmètre d'activation sans validation expresse.

## 4. Points de vigilance opérationnels

1. **Dépôt public et historique Git** : les flux JSON publiés peuvent rester accessibles dans l'historique des commits même après retrait d'un fichier. Ne jamais y déposer d'export utilisateur, de données de compte, de coordonnées privées ou de secrets.
2. **Artifacts GitHub Actions** : les sorties GSA/SAM/TED sont conservées 14 jours. Vérifier si elles contiennent des données personnelles et appliquer une rétention cohérente.
3. **Comptes de service** : le JSON du compte de service est fourni aux runners via le secret `FIREBASE_SERVICE_ACCOUNT`. Ne pas journaliser la clé privée ; les logs actuels affichent seulement l'adresse du compte de service dans certains workflows.
4. **Droits GitHub Actions** : limiter les workflows `contents: write` aux seuls fichiers de flux attendus et éviter de publier des sorties brutes non filtrées.
5. **Écritures Firebase périodiques** : le matching et les notifications sont des traitements actifs par définition si leurs déclenchements sont activés. Ils doivent être inclus dans la cartographie de données, les tests de sécurité et la procédure de fermeture de compte.
6. **Déploiement manuel** : la saisie du project ID constitue un garde-fou, mais un lancement correct peut modifier les règles/index de production. Aucun lancement n'a été effectué pendant cet audit.

## 5. Conclusion et travaux restants

- [x] Workflows de collecte et fichiers de sortie identifiés.
- [x] Workflows périodiques qui écrivent dans Firestore identifiés.
- [x] Déploiement Firestore manuel séparé des workflows de test.
- [x] Collections additionnelles présentes dans les modules serveur recensées.
- [ ] Examiner tous les champs sérialisés des flux publics et leur présence éventuelle de coordonnées professionnelles.
- [ ] Vérifier l'activation réelle et les derniers résultats des workflows sans déclencher de nouveau run.
- [ ] Confirmer les types d'identifiants stockés dans les champs UID du matching.
- [ ] Définir le traitement des sociétés, litiges, événements Stripe et journaux GitHub dans la politique de conservation.
- [ ] Réaliser les tests d'export et d'effacement sur émulateur avec jeux de données fictifs.
