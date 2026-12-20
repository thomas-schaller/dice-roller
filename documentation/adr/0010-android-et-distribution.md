# ADR 0010 — Android et distribution

- Statut : accepté
- Date : 2026-12-21
- Références : ADR 0002 à 0009.

## Contexte

Réutiliser le moteur Java sur Android hors connexion, sans serveur local ni duplication du domaine. Les modules partagés ciblent Java 17 ; le serveur utilise Java 25. La compatibilité Android effective reste à démontrer.

## Décisions

| Réf. | Décision |
| --- | --- |
| M01 | Dernière version majeure stable de Capacitor compatible Angular et Android à l'initialisation. |
| M02 | Version minimale Android fixée après prototype de compatibilité. |
| M03 | Prototype anticipé des API Java réellement utilisées, RandomGenerator et desugaring notamment. |
| M04 | Modules Maven partagés publiés dans GitHub Packages et consommés par Gradle ; Maven Local pour le développement. |
| M05 | Contrat fonctionnel commun REST/natif, DTO et mapping Capacitor spécifiques. |
| M06 | Fonctionnement intégral hors connexion : moteur, interface, SVG, traductions et ressources graphiques embarqués. |
| M07 | Racine de composition dice-android explicite, adaptateur natif, aucun basculement automatique vers REST. |
| M08 | APK signé installable directement initialement ; AAB/Google Play ultérieurs si nécessaire. |
| M09 | Build Angular CSR statique embarqué dans Capacitor. |
| M10 | Bibliothèques Angular versionnées dans GitHub Packages npm, conformément à A06. |
| M11 | JAR Spring Boot autonome et image Docker versionnée pour déploiement mutualisé. |

Alternatives écartées : réécriture du moteur en TypeScript, serveur HTTP embarqué, dépendance réseau obligatoire, distribution Play obligatoire dès V1. La publication Docker n'impose pas Kubernetes ni un reverse proxy particulier.

## Distribution cible

| Artefact | Canal |
| --- | --- |
| dice-domain et dice-application JAR | GitHub Packages Maven |
| JAR exécutable REST | GitHub Releases |
| Image Docker serveur | GitHub Container Registry |
| Bibliothèques Angular | GitHub Packages npm |
| dice-app statique | Déploiement facultatif |
| APK Android signé | GitHub Releases |

Versions communes des bibliothèques frontend selon A06, SemVer, lockfile, publication GitHub Actions distincte de CI. Développement local Maven Local et npm pack/file selon besoin. Identifiants de registry et clés de signature hors dépôt ; modalités exactes à définir lors de la mise en place. Aucun workflow de publication ni APK n'est présumé disponible.

## Prototype et critères

Compiler et exécuter les vrais modules partagés dans un environnement Android représentatif ; vérifier RandomGenerator, API Java utilisées, records, collections, desugaring et compatibilité Gradle/Capacitor. Tester le lancer via le pont natif, les invariants et l'absence de réseau. Déterminer ensuite minSdk et versions exactes. Si incompatibilité, documenter les alternatives avant modification du domaine. Ne pas présumer que --release 17 garantit la compatibilité Android.

## Conséquences

Priorité à Carnet d'aventure après le frontend statique, puis Android hors connexion, puis refonte/intégration Gestion-personnage. Les animations 2D et 3D sont des évolutions ultérieures (ADR 0009). Voir la feuille de route. Aucun changement de code, de configuration de publication ou de dépendance par cet ADR.
