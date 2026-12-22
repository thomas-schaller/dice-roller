# ADR 0010 — Android et distribution

- Statut : accepté
- Date : 2026-12-21
- Références : ADR 0002 à 0009.

## Contexte

Réutiliser le moteur Java sur Android hors connexion, sans serveur local ni duplication du domaine. Les modules partagés ciblent Java 17 ; le serveur utilise Java 25. Le prototype a validé l’exécution sur un téléphone API 36 ; le minimum retenu après cet essai est Android 15 (API 35).

## Décisions

| Réf. | Décision                                                                                                         |
| ---- | ---------------------------------------------------------------------------------------------------------------- |
| M01  | Dernière version majeure stable de Capacitor compatible Angular et Android à l'initialisation.                   |
| M02  | Android 15 minimum (API 35), imposé par `minSdkVersion`. Le support des versions antérieures est reporté.        |
| M03  | Prototype anticipé des API Java réellement utilisées, RandomGenerator et desugaring notamment.                   |
| M04  | Modules Maven partagés publiés dans GitHub Packages et consommés par Gradle ; Maven Local pour le développement. |
| M05  | Contrat fonctionnel commun REST/natif, DTO et mapping Capacitor spécifiques.                                     |
| M06  | Fonctionnement intégral hors connexion : moteur, interface, SVG, traductions et ressources graphiques embarqués. |
| M07  | Racine de composition dice-android explicite, adaptateur natif, aucun basculement automatique vers REST.         |
| M08  | APK signé installable directement initialement ; AAB/Google Play ultérieurs si nécessaire.                       |
| M09  | Build Angular CSR statique embarqué dans Capacitor.                                                              |
| M10  | Bibliothèques Angular versionnées dans GitHub Packages npm, conformément à A06.                                  |
| M11  | JAR Spring Boot autonome et image Docker versionnée pour déploiement mutualisé.                                  |

Alternatives écartées : réécriture du moteur en TypeScript, serveur HTTP embarqué, dépendance réseau obligatoire, distribution Play obligatoire dès V1. La publication Docker n'impose pas Kubernetes ni un reverse proxy particulier.

## Distribution cible

| Artefact                            | Canal                     |
| ----------------------------------- | ------------------------- |
| dice-domain et dice-application JAR | GitHub Packages Maven     |
| JAR exécutable REST                 | GitHub Releases           |
| Image Docker serveur                | GitHub Container Registry |
| Bibliothèques Angular               | GitHub Packages npm       |
| dice-app statique                   | Déploiement facultatif    |
| APK Android signé                   | GitHub Releases           |

Versions communes des bibliothèques frontend selon A06, SemVer, lockfile, publication GitHub Actions distincte de CI. Développement local Maven Local et npm pack/file selon besoin. Identifiants de registry et clés de signature hors dépôt ; modalités exactes à définir lors de la mise en place. Le prototype produit un APK debug local ; les workflows de publication et l’APK release signé restent à mettre en place.

## Prototype et critères

Compiler et exécuter les vrais modules partagés dans un environnement Android représentatif ; vérifier RandomGenerator, API Java utilisées, records, collections, desugaring et compatibilité Gradle/Capacitor. Tester le lancer via le pont natif, les invariants et l'absence de réseau. Les versions exactes du prototype sont consignées dans son README ; `minSdkVersion` est fixé à 35. Si incompatibilité, documenter les alternatives avant modification du domaine. Ne pas présumer que --release 17 garantit la compatibilité Android.

## Résultat du prototype et minimum Android

Le 21 décembre 2026, le prototype [android-compatibility](../../prototypes/android-compatibility/README.md)
a validé sur téléphone API 36 l’appel des modules Java partagés via Capacitor,
les records et collections utilisés, les sept types de dés, les expressions et
modificateurs, ainsi que les erreurs du contrat. Le premier lancer a été confirmé
manuellement après réouverture en mode avion. Le moteur Java reste inchangé.

`java.util.random.RandomGenerator` est disponible nativement depuis l’API 35
([référence Android](https://developer.android.com/reference/java/util/random/RandomGenerator)).
Le minimum initialement envisagé à 26 est donc remplacé par 35. L’installation
est refusée par Android sur une version antérieure, au lieu de laisser l’utilisateur
installer une application incapable de lancer les dés.

Le support Android antérieur à 15 est différé. Cette décision permet de poursuivre
les bibliothèques Angular et le frontend ; elle ne prétend pas résoudre le
backport ou le desugaring de `RandomGenerator`. Une exécution sur API 35 reste à
vérifier ; la réussite en API 36 ne prouve pas une compatibilité exhaustive.

Les tests et le formulaire multigroupe appartiennent au prototype et ne changent
pas l’interface V1 à un groupe (ADR 0008). L’application finale, la signature
release et la distribution restent des étapes distinctes.

## Conséquences

Priorité à Carnet d'aventure après le frontend statique, puis Android hors connexion, puis refonte/intégration Gestion-personnage. Les animations 2D et 3D sont des évolutions ultérieures (ADR 0009). Voir la feuille de route. Cette mise à jour documente le prototype et le minimum Android retenu ; aucune publication ni clé de signature release n’est introduite.

## Validation de l’application finale (22 décembre 2026)

L’hôte Angular final et son adaptateur Capacitor sont installés et validés sur
Android 16 (API 36). Les deux tests instrumentés du moteur partagé passent.
Après arrêt complet, l’application redémarre en mode avion avec Wi-Fi désactivé
et permet les sept types de dés via son interface réelle, sans serveur REST.
Les quantités, modificateurs, valeurs et totaux ont été contrôlés ; réinitialisation
et nouveau lancer 1D6 réussissent également. Le minimum déclaré reste API 35,
dont l’exécution spécifique reste à vérifier. Cette validation debug ne réalise
ni la signature release ni la publication des artefacts.
