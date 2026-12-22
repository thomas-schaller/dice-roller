# Feuille de route

Les étapes sont des objectifs, sauf celles explicitement marquées terminées. Le développement suit TCRDD, avec tests et intégration progressive selon ADR 0006.

| Étape | Objectif | État |
| --- | --- | --- |
| 1 | Domaine, application, REST et bootstrap Java | Terminé, tests et démarrage confirmés localement |
| 2 | Conception frontend ADR 0004 à 0010 | Décisions validées, documentation en revue |
| 3 | Prototype de compatibilité Java / Android | Réalisé : moteur partagé et pont Capacitor validés sur API 36 ; minimum déclaré API 35 |
| 4 | Initialisation workspace Angular, versions compatibles, qualité et CI | En cours : W01/W02/W03 réalisés ; typage renforcé, qualité, tests et CI restent à configurer |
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

## Workspace frontend — W01/W02

Le [workspace Angular CLI](../frontend/README.md) est initialisé, sans projet
exécutable. Versions : Angular 22.3.4, CLI 22.3.2, Node 26.15.1 LTS,
TypeScript 6.0.3, pnpm 12.30.1 et RxJS 7.8.2. L’installation figée, la lecture de
la configuration et une génération d’application à blanc ont été validées.
Les répertoires préparatoires `.gitkeep` sont conservés sans déclarations de
projets fictifs dans `angular.json`.

W03 créera les projets réels progressivement. W04 renforcera TypeScript ; W05/W06
traiteront qualité et frontières ; W07/W08 les environnements de tests ; W09 le
workflow TCRDD ; W10/W11 la CI et la protection de main ; W12 la validation globale.
Aucun build d’application ni test fonctionnel Angular n’est annoncé à l’étape W02.
Le prototype Android et ses versions restent indépendants.

## W03 — Projets frontend et packaging

Les neuf squelettes sont créés : trois bibliothèques TypeScript pures, quatre
bibliothèques Angular et deux hôtes privés. Le choix du monorepo pnpm et
l’indépendance Angular de `dice-animation` sont consignés dans les ADR 0004/0005.
Le builder officiel Angular 22 remplace ng-packagr désormais déprécié.

Le contrôle `pnpm verify:packages` nettoie et compile les neuf projets, vérifie
les sept archives et compile un consommateur Angular hors workspace. Les
références `workspace:*` sont converties, les déclarations de types et imports
ESM sont utilisables et les imports profonds sont refusés. Voir le
[README frontend](../frontend/README.md) et le [packaging](frontend/packaging.md).

Le premier composant et les deux hôtes sont des squelettes techniques. Aucun
lancer TypeScript ni adaptateur opérationnel n’est développé. W04 est la prochaine
étape ; les tests fonctionnels, la qualité/CI et l’assemblage natif final restent
à réaliser. Les avertissements transitifs de l’outillage sont documentés.
