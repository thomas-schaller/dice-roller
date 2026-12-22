# Revue technique V1 — 22 décembre 2026

Référence auditée : [8b0097c](https://github.com/thomas-schaller/dice-roller/commit/8b0097ca3f730b1bbae9a0e009c93124a7475c5e).
Revue statique ciblée des sources, configurations, tests de cycle de vie et composant, contrats, documentation et CI. Pas de nouvelle exécution locale, de scan CVE exhaustif, de mesure de couverture indépendante ni de validation sur appareil. Les résultats locaux sont ceux documentés par le développeur. La [CI distante](https://github.com/thomas-schaller/dice-roller/actions/runs/51132751932) est verte, mais ne couvre que le frontend. Cette revue ne vaut pas certification de sécurité.

## Synthèse

Architecture globalement cohérente : domaine Java partagé sans réécriture, composition explicite HTTP/natif, trois packages TS purs, quatre bibliothèques Angular, deux hôtes. Le service TS orchestre sans tirer de dés ; les contrôles de réponse vérifient les invariants sans substituer un résultat. Copies défensives Java et snapshots TS, totaux Java long et TS safe integer (maximum absolu inférieur à 43 milliards), validation des groupes avant tirage. Les tests de cycle de vie couvrent concurrence, annulation, timeout, réponse tardive, conservation du résultat, destruction et isolation ; les tests UI couvrent autoRoll, validation, D100 et événements. Packaging externe documenté et vérifié par CI. Pas de refonte architecturale recommandée.

## Constats et actions

P1 = avant intégration/publication ; P2 = durcissement à planifier ; P3 = évolution. Les anomalies statiques sont distinguées des risques à reproduire.

| ID | Priorité | Nature | Constat et critère de clôture |
| --- | --- | --- | --- |
| RV01 | P1 | Lacune CI avérée | `.github/workflows/ci.yml` agrège uniquement frontend ; aucun Maven verify ni build natif. Ajouter backend et Android build/lint, puis agrégation obligatoire. |
| RV02 | P1 | Lacune CI avérée | `frontend/e2e/backend.spec.ts` est ignoré sauf DICE_BACKEND_TEST=1 ; workflow ne démarre pas Java. Démarrer le JAR, attendre disponibilité, activer le scénario et vérifier les résultats, arrêter le processus. Ajouter conformité OpenAPI et détection de rupture. |
| RV03 | P1 | Écart connu C04 | `RestExceptionHandler.java` ne fournit ni code ni paramètres ; HTTP retombe sur INVALID_REQUEST pour tout 4xx. Introduire erreurs métier typées, mapping REST et natif cohérent, tests de contrat et OpenAPI. Ne pas parser les messages français. |
| RV04 | P1 | Risque de contrat à reproduire | `DiceGroupRequest` utilise int/Integer ; le natif refuse chaînes et fractions explicitement. Vérifier coercitions Jackson, null, dépassements, groupes absents/null et éléments null. Exiger 400 structuré, pas 500, sans modifier la règle modifier absent/null = 0. |
| RV05 | P1 | Écart architectural futur | `providers.ts` crée le service par composant, mais les hôtes fournissent DICE_ANIMATION à la racine. NoOp stateless sans conséquence actuelle ; avant animation stateful, fournir une instance par lanceur et tester deux animations simultanées et destruction. |
| RV06 | P1 | Risque de cycle de vie | `dice-roller.ts` réinitialise le formulaire sur changement de request même pendant un lancer ; résultat/événement de l'ancienne requête peut arriver après changement. Définir sémantique hôte (annuler ou différer), tester changement de request, reset et réactivation autoRoll pendant moteur/animation. |
| RV07 | P1 | Résolu le 22 décembre 2026 | Ruleset main actif : PR obligatoire, suppression et force push interdits, aucun bypass, zéro approbation obligatoire, CI status requis et branche à jour avant fusion. Configuration vérifiée via API GitHub. |
| RV08 | P1 | Distribution non finalisée | Android app/build.gradle consomme SNAPSHOT Maven Local ; versionName 1.0, versionCode 1 ; targetSdk non explicite dans ce fichier. Vérifier manifeste fusionné, aligner versions release, publier JAR immuables, signer hors dépôt et tester APK minifié sur API 35/36. |
| RV09 | P2 | Risque API publique | `DiceRollerService.publish` appelle les observateurs synchrones ; reset/dispose réentrant pendant ANIMATING ou COMPLETED peut rendre état et résolution incohérents. Tester réentrance et transitions terminales, définir comportement ; pas de panne V1 reproduite. |
| RV10 | P2 | Durcissement HTTP | `normalizeBaseUrl` valide URL mais renvoie la chaîne brute ; tester caractères de contrôle, chemins relatifs à la racine et slash final. Distinguer erreurs d'authentification, 429 et configuration selon contrat C04 ; aucun retry automatique. |
| RV11 | P2 | Sécurité supply chain | Workflows contents:read (positif), mais actions référencées par tags majeurs. Épingler SHA complets ou lockfile de workflows, automatiser mises à jour, ajouter audit npm/Maven/Gradle et suivi des avertissements transitifs. Référence : https://docs.github.com/en/actions/reference/security/secure-use. Aucun CVE précis établi. |
| RV12 | P2 | Accessibilité / intégration | Labels, aria-live, aria-busy, IDs distincts présents ; vérifier clavier, contraste, lecteurs d'écran, zoom, thèmes hôtes et D100 (annonces potentiellement répétées). Ajouter tests de contrat public et harness CDK prévus ADR 0006. |
| RV13 | P2 | Configuration Android | Manifest autorise INTERNET et backup (valeurs du template). Hors ligne confirmé mais permission ne prouve ni trafic ni absence de trafic. Vérifier nécessité, politique backup, navigation WebView et configuration release. |
| RV14 | P2 | Documentation | OpenAPI décrit encore assemblage serveur à réaliser ; README et feuille de route annoncent CI distante à confirmer. Actualiser état CI et description OpenAPI, puis enrichir schéma lors de C04. |

## Plan de stabilisation proposé

1. C04 et parité des validations REST/natif (RV03/RV04), TCRDD avec cas invalides et tests de contrat.
2. Cycle de vie du composant hôte (RV06/RV09), puis CI backend et intégration réelle (RV01/RV02). RV07 est résolu.
3. Packaging et release reproductibles, API 35, signature, durcissement dépendances et manifeste (RV08/RV11/RV13).
4. Intégration Carnet d'aventure avec archives npm, tests d'accessibilité et thèmes ; vérifier l'isolation des animations avant leur implémentation (RV05/RV12).
5. Animations 2D puis 3D selon ADR 0009. Multigroupe UI, historique et support Android inférieur à 15 restent hors périmètre V1.

Les priorités sont des recommandations de revue, pas des ADR acceptés. Aucun code fonctionnel modifié par la revue. Le développeur a activé et complété le ruleset après la revue. Les tests de régression proposés restent à écrire et exécuter. Ne pas confondre CI verte frontend avec validation complète du produit.

## Clôture RV07 / S04

Le 22 décembre 2026 à 19 h 43, le [ruleset main](https://github.com/thomas-schaller/dice-roller/rules/30072696) a été vérifié via API : enforcement active, branches main et par défaut, deletion et non_fast_forward interdits, pull_request obligatoire, zéro approbation requise, aucun bypass, required_status_checks avec CI status (integration_id 15368), strict_required_status_checks_policy=true. S04 est terminé. Le rejet effectif d'une fusion en échec n'a pas été testé. La CI agrégée ne couvre encore que le frontend ; RV01/RV02 restent ouverts.

## Évolutions graphiques validées après revue

Les tâches S10 à S14 sont consignées dans la [feuille de route](feuille-de-route.md) et les décisions dans [ADR 0011](adr/0011-representation-graphique-animation-2d.md). Elles ne constituent pas des anomalies de la V1. RV05, RV06 et RV09 restent à traiter avant l'animation 2D stateful.
