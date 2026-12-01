# Audit des champs publiés des flux de sources

> Vérification statique des collecteurs et lecture des fichiers JSON publics présents sur `main`. Les fichiers peuvent être remplacés par les workflows ; les exemples observés correspondent aux commits actuellement lus. Cet audit ne constitue pas une validation juridique des licences ni des annonces sources.

## Synthèse par source

| Source | Champs effectivement sérialisés | Données personnelles repérées dans le mapping | Évaluation |
|---|---|---|---|
| BOAMP | Identifiant avis, intitulé, acheteur, lieu, échéance, URL, source, classification, statut de vérification | Aucun email/téléphone/nom de contact dans le mapping observé ; le champ acheteur est une désignation d'organisme | Minimisation plutôt bonne ; intitulés libres à contrôler ponctuellement |
| BODACC | Identifiant, type d'événement, ville/département, date, lien officiel, statut | Le mapping sélectionne explicitement un petit ensemble de champs ; pas de nom de personne, email ou téléphone copié | Très bonne minimisation observée |
| TED (collecteur `collect_ted.py`) | Numéro, titre, acheteur, pays, CPV, échéance, date, type, URL | Pas de contact direct demandé dans `FIELDS` | Pas de coordonnées directes dans le mapping ; le titre et l'acheteur sont des données de marché |
| TED (collecteur `ted_procurement.py`) | Numéro, titre, acheteur, pays, date, échéance, type, URL, direction, statut, notes | Pas de coordonnées directes demandées dans `FIELDS` | Pas de coordonnées directes dans le mapping |
| GSA Auctions | Identifiant de lot, URL, titre, description, statut, prix/enchère, devise, lieu, dates, notes | L'API brute propose aussi `coEmail`, `coPhone`, `contractOfficer`, adresses et codes postaux, mais le normaliseur ne copie pas ces valeurs dans chaque annonce | Bonne minimisation du contenu des lots ; attention à ne pas exposer les réponses brutes ou les artifacts |
| SAM.gov | Identifiant, titre, numéro de sollicitation, organisme, bureau, dates, type, codes, lieu, URL, statut, notes | Le normaliseur n'extrait pas d'email ni de téléphone ; les champs bureau et organisme peuvent identifier des entités administratives | Minimisation plutôt bonne ; vérifier le contenu réel avant publication |

## Constats sur les fichiers actuellement publiés

- Le flux BOAMP contient des champs acheteur, titre, lieu, échéance et URL ; aucun champ de contact individuel n'est visible dans les exemples examinés.
- Le flux BODACC ne reprend que les champs minimisés définis dans `normalize_notice`.
- Le flux TED public examiné contient le nom de l'acheteur institutionnel, le pays, le titre et les dates ; aucun email ni téléphone.
- Le flux GSA contient un tableau `api_field_names` où figurent des noms de champs tels que `coEmail`, `coPhone` et `contractOfficer`, mais les valeurs correspondantes ne sont pas copiées dans les objets normalisés. Le tableau des noms de champs n'est pas en lui-même une divulgation des valeurs.
- Le chemin `data/sam-buyer-opportunities.json` n'était pas présent sur `main` au moment de la lecture ; le workflow le crée lors d'une collecte réussie. Ne pas conclure que le flux est vide ou que le workflow est inactif.
- Les artifacts GSA/SAM/TED sont annoncés avec une rétention de 14 jours. Ils contiennent les flux normalisés de revue, pas les réponses brutes API dans les scripts observés.

## Défaut de cohérence TED à traiter

Deux workflows publient dans le même chemin `data/ted-buyer-opportunities.json` :

1. `.github/workflows/collect-ted.yml` lance `scripts/collect_ted.py` et produit un schéma avec `id`, `buyer`, `country`, `cpv`, `deadline`, `publicationDate`, `noticeType`.
2. `.github/workflows/ted-procurement.yml` lance `scripts/ted_procurement.py` et produit un schéma différent avec `source_id`, `source_notice_id`, `buyer_name`, `buyer_country`, `publication_date`, `deadline_date`, `direction`, `review_status`.

Les deux workflows ont `contents: write` et font un `git push`. Ils peuvent se remplacer mutuellement, produire des conflits de push ou rendre le consommateur du flux incompatible selon le dernier workflow exécuté. Le problème est fonctionnel et indépendant du RGPD. Il faut choisir un collecteur canonique ou séparer les chemins, puis ajouter un test de contrat de schéma.

## Mesures recommandées

1. Conserver uniquement les champs nécessaires à la découverte d'opportunités.
2. Ajouter des tests qui interdisent les clés de contact directes (email, téléphone, nom de contact, adresse personnelle) dans les flux publics, tout en autorisant les champs nécessaires de localisation professionnelle.
3. Ne jamais publier les réponses API brutes, les fichiers de configuration ou les exports utilisateur dans le dépôt public ou les artifacts.
4. Appliquer le même contrôle aux commits, artifacts, journaux et historiques Git.
5. Pour les données publiques de marché, conserver les liens vers l'avis officiel et afficher leur statut non vérifié ; ne pas transformer un signal en commande ferme.
6. Résoudre le conflit des deux collecteurs TED avant de considérer le flux TED comme stable.

## Statut

- [x] Vérifier les champs normalisés de cinq sources.
- [x] Vérifier des échantillons des flux BOAMP, BODACC, TED et GSA actuellement publiés.
- [x] Confirmer que les champs de contact GSA existent dans le schéma API mais sont écartés du mapping.
- [x] Identifier le chemin TED écrit par deux workflows avec deux schémas incompatibles.
- [ ] Choisir et appliquer une correction TED sur une branche dédiée, avec test de contrat et CI.
- [ ] Tester les clés interdites sur des fixtures synthétiques de chaque collecteur.
- [ ] Vérifier périodiquement les artifacts et historiques Git.
