# Feuille de route

Les étapes sont des objectifs, sauf celles explicitement marquées terminées. Le développement suit TCRDD, avec tests et intégration progressive selon ADR 0006.

| Étape | Objectif | État |
| --- | --- | --- |
| 1 | Domaine, application, REST et bootstrap Java | Terminé, tests et démarrage confirmés localement |
| 2 | Conception frontend ADR 0004 à 0010 | Décisions validées, documentation en revue |
| 3 | Prototype de compatibilité Java / Android | À faire en priorité |
| 4 | Initialisation workspace Angular, versions compatibles, qualité et CI | À faire |
| 5 | Contrats et service applicatif TypeScript, adaptateur sans animation | À faire |
| 6 | Adaptateur HTTP, évolution des codes d'erreur Java et OpenAPI (C04) avant finalisation | À faire |
| 7 | Interface groupe unique, SVG statique, thèmes, accessibilité et événements | À faire |
| 8 | Intégration dans Carnet d'aventure | À faire |
| 9 | Application Android hors connexion, adaptateur natif et APK signé | À faire |
| 10 | Refonte Carnet d'aventure / Gestion-personnage, déplacement de la création de personnage et intégration du lanceur | À faire |
| 11 | Animation 2D | Ultérieur |
| 12 | Animation 3D Three.js et enrichissements | Ultérieur ; ADR 0011 à étudier |

Dice-app sert de banc de développement et de tests ; déploiement public facultatif. La distribution Maven/npm, JAR, image Docker et APK est mise en place progressivement selon les besoins d'intégration et ADR 0010. La protection de main et les workflows restent à configurer. Les versions, minSdk, seuils graphiques et signatures non finalisées seront vérifiés lors des étapes correspondantes.

La gestion multigroupe UI, la saisie textuelle et l'historique restent hors V1. Le backend et les contrats conservent le support multigroupe.
