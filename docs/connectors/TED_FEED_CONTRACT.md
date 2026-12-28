# Contrats des flux TED DealHunter

Les deux flux TED sont volontairement séparés : ils ont des finalités et des schémas distincts. Aucun workflow ne doit écrire dans le fichier de l'autre.

## 1. Flux public utilisé par l'interface

- Fichier : `data/ted-buyer-opportunities.json`
- Producteur unique : `scripts/collect_ted.py`
- Workflow : `.github/workflows/collect-ted.yml`
- Version : `schema_version: 1`
- Contrat : racine avec `source`, `source_url`, `license`, `query`, `collected_at`, `count`, `total_available`, `schema_version`, `notices[]`.
- Chaque avis expose notamment `id`, `title`, `buyer`, `country`, `cpv`, `deadline`, `publicationDate`, `noticeType`, `url`, `source`, `verified`.
- Le lecteur dans `index.html` attend actuellement `source === "TED — API officielle de recherche"` et le tableau `notices`. Ce contrat ne doit pas être modifié sans mise à jour et test du lecteur.

## 2. Flux de revue des avis de marchés publics

- Fichier : `data/ted-procurement-review.json`
- Producteur unique : `scripts/ted_procurement.py`
- Workflow : `.github/workflows/ted-procurement.yml`
- Version : `schema_version: 1`
- Contrat : racine avec `source`, `source_url`, `api_url`, `query`, `collected_at`, `total_matching_notices`, `raw_count`, `count`, `direction`, `review_status`, `notices[]`, `diagnostic`.
- Chaque avis est un signal acheteur non vérifié et en attente de revue : `direction=buyer`, `opportunity_type=public_procurement_notice`, `demand_status=unverified`, `review_status=pending`. Il ne doit jamais être converti automatiquement en demande commerciale confirmée.

## Règles d'exploitation

- Les deux workflows peuvent s'exécuter sans écrasement mutuel.
- Les tests du mapping et du contrat de revue utilisent des fixtures locales et ne font aucun appel réseau.
- Les avis TED sont des signaux publics, pas des commandes garanties. Vérifier l'avis original, son statut et son échéance.
- Toute évolution de schéma augmente explicitement `schema_version` et met à jour les tests et les consommateurs concernés.
