# ADR 0004 — Architecture hexagonale frontend

- Statut : accepté
- Date : 2026-12-20

## Contexte

Le backend REST V1 est implémenté. Le frontend Angular doit être réutilisable dans Dice App, Carnet d'aventure et Gestion-personnage, et fonctionner hors connexion sur Android via Capacitor et le moteur Java partagé. L'ADR 0001 impose le résultat avant animation. Le frontend ne réimplémente pas les règles métier Java.

## Décisions

| ID | Décision retenue | Alternatives écartées et justification |
| --- | --- | --- |
| A01 | Workspace Angular CLI multi-projets complété par un monorepo pnpm, création progressive des bibliothèques, sans Nx | Application monolithique : réutilisation moins aisée ; Nx : outillage supplémentaire non nécessaire actuellement. |
| A02 | Couche application TypeScript indépendante d'Angular, contrats et adaptateurs séparés | Orchestration dans l'UI : couplage ; domaine TypeScript dupliqué : divergence avec Java. |
| A03 | Composition explicite dans chaque hôte via fonctions de providers réutilisables | Assemblage implicite ou providers manuels répétés : choix des adaptateurs moins visible ou duplication. |
| A04 | Interfaces TypeScript pures ; InjectionToken, factories et intégration dans dice-angular | Classes abstraites comme tokens ou tokens Angular dans les contrats : couplage inutile. |
| A05 | Service applicatif avec état par instance de lanceur | Service sans état et orchestration UI, ou séparation supplémentaire session/cas d'utilisation : moins adapté au cycle de vie actuel. |
| A06 | Dépendances locales en développement puis GitHub Packages, scope @thomas-schaller, version SemVer commune, publication CI à terme | npm public, submodules ou distribution exclusivement locale : moins adaptés à la réutilisation envisagée. |
| A07 | DTO REST manuels isolés, OpenAPI comme référence, génération des types ultérieure si utile | Génération complète ou immédiate des types : complexité disproportionnée pour un endpoint. |
| A08 | Organisation hybride : fonctionnalités pour UI, responsabilités pour les autres bibliothèques ; tests unitaires colocalisés ; API publiques explicites | Organisation uniformément technique ou fonctionnelle : moins adaptée à la diversité des modules. |
| A09 | ESLint dès l'initialisation, Dependency Cruiser lorsque plusieurs bibliothèques sont implémentées ; contrôles CI | Revue manuelle seule ou outil unique : couverture moins complète des frontières et cycles. |

## Workspace cible

- dice-app : application de développement, de démonstration et de tests, racine de composition ; déploiement Web public facultatif.
- dice-android : application Angular dédiée à Capacitor, créée ultérieurement, racine de composition indépendante de dice-app.
- dice-contracts : modèles RollRequest, RollResult et ports DiceRollerPort, DiceAnimationPort.
- dice-application : orchestration et état du lancer, sans Angular.
- dice-angular : tokens, factories et providers d'intégration.
- dice-ui : formulaire, validation ergonomique, affichage, événements hôte.
- dice-adapter-http : HttpClient, DTO REST et mapping.
- dice-adapter-capacitor : pont natif et mapping.
- dice-animation : bibliothèque TypeScript pure pour les stratégies de présentation, sans Angular ; Three.js reste ultérieur.

Les bibliothèques sont créées selon les besoins. Les répertoires internes suivent leurs responsabilités (models/ports, services/state, tokens/providers/factories, fonctionnalités UI, dto/mappers/adapters, scène/rendu). Les tests unitaires *.spec.ts sont proches du code ; les tests end-to-end sont séparés. Aucun répertoire générique sans responsabilité définie. Les consommateurs passent par public-api.ts et les points d'entrée publics.

## Priorités et révision du périmètre (2026-12-20)

Développer les bibliothèques et dice-app comme banc d’essai, puis intégrer le lanceur dans Carnet d’aventure. Réaliser ensuite dice-android entièrement hors connexion, avant la refonte de Carnet d’aventure et Gestion-personnage (déplacement de l’interface de création de personnage vers Gestion-personnage), puis intégrer le lanceur dans Gestion-personnage. Anticiper un prototype de compatibilité Java/Android, notamment RandomGenerator. Aucun déploiement Web autonome n’est un prérequis Android. Les ressources et le moteur Java sont embarqués dans l’APK ; aucun serveur REST distant ou local n’est requis.

## Présentation réutilisable (T05 validée)

Dice-ui utilise HTML natif et Angular CDK selon les besoins, sans dépendance à Angular Material. Un contrat public de variables CSS avec valeurs par défaut permet aux hôtes de personnaliser les styles et de suivre dynamiquement leurs thèmes. La correspondance avec les variables Material appartient à l’hôte ; les noms exacts et les valeurs du contrat restent à définir. La configuration du rendu Three.js est distincte. Les hôtes restent libres de leur bibliothèque graphique. Aucun ajout de Material dans dice-app ou dice-android sans besoin identifié. Les contrôles personnalisés doivent être testés, notamment pour l’accessibilité et le clavier.

## Composants standalone (T06 validée)

Tous les nouveaux composants, directives et pipes Angular de Dice Roller sont standalone. Aucun NgModule propre au projet n’est introduit. Les composants déclarent directement leurs dépendances de template via imports ; les bibliothèques tierces exposant des NgModules peuvent néanmoins être importées si nécessaire. Les applications dice-app et dice-android utilisent un bootstrap standalone et une configuration explicite des providers. Les points d’entrée publics de dice-ui exposent les composants réutilisables sans imposer de module d’assemblage aux hôtes. Le découpage hexagonal et les frontières entre bibliothèques restent inchangés. Cette approche facilite les imports ciblés, les tests isolés et la réutilisation ; l’alternative NgModules propres au projet est écartée pour éviter une couche de déclaration supplémentaire.

## Frontières

Dépendances directes autorisées entre projets (liste exhaustive hors dépendances internes au projet) :

| Projet | Peut dépendre de |
| --- | --- |
| dice-contracts | Aucun autre projet |
| dice-application | dice-contracts |
| dice-angular | dice-contracts, dice-application |
| dice-ui | dice-contracts, dice-application, dice-angular |
| dice-adapter-http | dice-contracts, dice-angular |
| dice-adapter-capacitor | dice-contracts, dice-angular |
| dice-animation | dice-contracts |
| dice-app | Toutes les bibliothèques ci-dessus selon les besoins |
| dice-android | Toutes les bibliothèques ci-dessus selon les besoins, sans dépendance à dice-app |

Le cœur ne dépend ni d'Angular, ni de Capacitor, ni de Three.js. Aucun cycle ni import profond entre bibliothèques. ESLint fournit un retour rapide sur les imports ; Dependency Cruiser contrôle le graphe résolu, y compris les alias et imports relatifs selon configuration. Les règles bloquantes et les tests de leur efficacité sont définis dans l'[ADR 0006](0006-strategie-tests-frontend.md). Les points d'entrée secondaires dice-application/testing et dice-ui/testing sont réservés aux tests et compositions dédiées, hors production normale. Les contrôles globaux sont exécutés avant intégration et en CI, sans imposer leur exécution à chaque microcycle TCRDD.

## Composition et cycle de vie

Chaque hôte sélectionne explicitement le moteur HTTP ou Capacitor et l'adaptateur d'animation. Les fonctions de configuration (noms indicatifs : provideDiceRoller, provideHttpDiceRoller, provideCapacitorDiceRoller, provideThreeJsDiceAnimation) facilitent cet assemblage. Les tokens Angular restent hors des contrats purs. La factory construit le service avec ses ports. Le service avec état, le formulaire et la scène d'animation sont isolés par instance de composant ; les adaptateurs sans état et leur configuration peuvent être partagés. Ne pas fournir un service applicatif avec état comme singleton global.

Le service empêche les lancers concurrents dans une même instance, obtient le résultat définitif du moteur Java, le conserve et orchestre l'animation. Une erreur de tirage est distincte d'une erreur de rendu : cette dernière ne change pas le résultat et entraîne une présentation de secours. L'UI émet le résultat une seule fois vers l'hôte. Aucun retry automatique du POST. L'hôte conserve le contexte métier et la difficulté.

## Contrats et distribution

Les DTO REST restent internes à dice-adapter-http, distincts des modèles applicatifs et du contrat natif. OpenAPI reste la référence du transport REST ; des tests de conformité doivent limiter les divergences. Une génération de types seule (par exemple openapi-typescript) pourra remplacer les DTO manuels sans modifier les frontières. Les types statiques ne valident pas le JSON à l'exécution.

Les bibliothèques distribuables utilisent des points d'entrée publics et une version commune. Développement local avant publication GitHub Packages ; automatisation GitHub Actions et peerDependencies adaptées lors de la mise en place de la distribution.

## Choix technologiques

Les décisions T01 à T14 sont consolidées dans l'[ADR 0005](0005-choix-technologiques-frontend.md), qui complète les décisions T05 et T06 ci-dessus sans modifier les frontières. Les versions exactes et les configurations restent à vérifier à l'initialisation.

## Conséquences et décisions restantes

Davantage de bibliothèques et de configuration, en échange d'une isolation testable, de la réutilisation et de la possibilité de remplacer les adaptateurs. Développement TDD/TCRDD. Aucun workspace ni outil n'est installé par cet ADR. Versions, signatures exactes, notification d'état, validation JSON à l'exécution, détails d'animation, et compatibilité Android restent à préciser. La stratégie de tests est consolidée dans l'ADR 0006 ; ses configurations restent à implémenter. Persistance hors V1.

## Précision de périmètre (ADR 0009)

Le port d'animation est conservé ; la première livraison utilise un adaptateur sans animation et une représentation HTML/SVG dans dice-ui. Les dépendances Three.js et les scènes 3D ne sont introduites qu'à l'étape ultérieure. La matrice des dépendances cible reste applicable.

## Précision W03 — 22 décembre 2026

Le workspace Angular est complété par des packages pnpm indépendants sous
`frontend/projects/`, avec manifestes, dépendances `workspace:*` et version commune
0.1.0. Les trois bibliothèques `dice-contracts`, `dice-application` et
`dice-animation` utilisent `tsc` ; les quatre bibliothèques Angular utilisent le
builder officiel Angular 22 `@angular/build:library`, au format APF partiel.

La proposition initiale ng-packagr a été testée : son package 22.3.0 et son ancien
builder sont dépréciés. Le builder de remplacement a été retenu après validation
avec pnpm, compilation des hôtes et consommation des archives hors workspace.
Voir [la stratégie de packaging](../frontend/packaging.md).

`dice-animation` dépend uniquement de `dice-contracts`. Les providers Angular
concrets d’animation seront assemblés par les hôtes ; aucune dépendance vers
`dice-angular` n’est autorisée dans ce package. Les contrôles architecturaux
bloquants restent à installer en W06 : les manifestes ne les remplacent pas.
Les neuf projets créés en W03 restent des squelettes sans logique métier. Le
squelette `dice-android` ne modifie pas la priorité d’intégration de Carnet d’aventure.
