# Feuille de route

Les étapes sont des objectifs, sauf celles explicitement marquées terminées. Le développement suit TCRDD, avec tests et intégration progressive selon ADR 0006.

| Étape | Objectif | État |
| --- | --- | --- |
| 1 | Domaine, application, REST et bootstrap Java | Terminé, tests et démarrage confirmés localement |
| 2 | Conception frontend ADR 0004 à 0010 | Décisions validées, documentation en revue |
| 3 | Prototype de compatibilité Java / Android | Réalisé : moteur partagé et pont Capacitor validés sur API 36 ; minimum déclaré API 35 |
| 4 | Initialisation workspace Angular, versions compatibles, qualité et CI | Prochaine étape |
| 5 | Contrats et service applicatif TypeScript, adaptateur sans animation | À faire |
| 6 | Adaptateur HTTP, évolution des codes d'erreur Java et OpenAPI (C04) avant finalisation | À faire |
| 7 | Interface groupe unique, SVG statique, thèmes, accessibilité et événements | À faire |
| 8 | Intégration dans Carnet d'aventure | À faire |
| 9 | Application Android hors connexion, adaptateur natif et APK signé | À faire |
| 10 | Refonte Carnet d'aventure / Gestion-personnage, déplacement de la création de personnage et intégration du lanceur | À faire |
| 11 | Animation 2D | Ultérieur |
| 12 | Animation 3D Three.js et enrichissements | Ultérieur ; ADR 0011 à étudier |

Dice-app sert de banc de développement et de tests ; déploiement public facultatif. La distribution Maven/npm, JAR, image Docker et APK est mise en place progressivement selon les besoins d'intégration et ADR 0010. La protection de main et les workflows restent à configurer. Le minimum Android retenu est Android 15 (API 35) ; l’exécution du prototype a été validée sur API 36, et un essai sur API 35 reste à faire. Les versions frontend, seuils graphiques et signatures non finalisées seront vérifiés lors des étapes correspondantes.

La gestion multigroupe UI, la saisie textuelle et l'historique restent hors V1. Le backend et les contrats conservent le support multigroupe.

## Bilan du prototype Android — 21 décembre 2026

Le prototype [android-compatibility](../prototypes/android-compatibility/README.md)
embarque les vrais modules `dice-domain` et `dice-application` via Maven Local,
sans Spring Boot ni réseau. La compilation, les tests du pont natif, les dés,
groupes et modificateurs ont été validés sur le téléphone API 36. Le premier
lancer a aussi été confirmé manuellement après réouverture en mode avion.

Le `minSdkVersion` passe de 26 à 35 pour refuser l’installation sur les systèmes
sans l’API native `RandomGenerator`. Le support des versions antérieures est
reporté et ne bloque pas l’étape 4. L’interface multigroupe du prototype est un
outil de validation ; le périmètre frontend V1 reste inchangé. L’APK release et
les canaux de distribution de l’étape 9 restent à mettre en place.
