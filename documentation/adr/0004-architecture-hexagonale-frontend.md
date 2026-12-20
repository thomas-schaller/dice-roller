# ADR 0004 — Architecture hexagonale frontend

- Statut : accepté
- Date : 2026-12-20

## Contexte

Le backend REST V1 est implémenté. Le frontend Angular doit être réutilisable dans Dice App, Carnet d'aventure et Gestion-personnage, et fonctionner hors connexion sur Android via Capacitor et le moteur Java partagé. L'ADR 0001 impose le résultat avant animation. Le frontend ne réimplémente pas les règles métier Java.

## Décisions

| ID | Décision retenue | Alternatives écartées et justification |
| --- | --- | --- |
| A01 | Workspace Angular CLI multi-projets, création progressive des bibliothèques, sans Nx | Application monolithique : réutilisation moins aisée ; Nx : outillage supplémentaire non nécessaire actuellement. |
| A02 | Couche application TypeScript indépendante d'Angular, contrats et adaptateurs séparés | Orchestration dans l'UI : couplage ; domaine TypeScript dupliqué : divergence avec Java. |
| A03 | Composition explicite dans chaque hôte via fonctions de providers réutilisables | Assemblage implicite ou providers manuels répétés : choix des adaptateurs moins visible ou duplication. |
| A04 | Interfaces TypeScript pures ; InjectionToken, factories et intégration dans dice-angular | Classes abstraites comme tokens ou tokens Angular dans les contrats : couplage inutile. |
| A05 | Service applicatif avec état par instance de lanceur | Service sans état et orchestration UI, ou séparation supplémentaire session/cas d'utilisation : moins adapté au cycle de vie actuel. |
| A06 | Dépendances locales en développement puis GitHub Packages, scope @thomas-schaller, version SemVer commune, publication CI à terme | npm public, submodules ou distribution exclusivement locale : moins adaptés à la réutilisation envisagée. |
| A07 | DTO REST manuels isolés, OpenAPI comme référence, génération des types ultérieure si utile | Génération complète ou immédiate des types : complexité disproportionnée pour un endpoint. |
| A08 | Organisation hybride : fonctionnalités pour UI, responsabilités pour les autres bibliothèques ; tests unitaires colocalisés ; API publiques explicites | Organisation uniformément technique ou fonctionnelle : moins adaptée à la diversité des modules. |
| A09 | ESLint dès l'initialisation, Dependency Cruiser lorsque plusieurs bibliothèques sont implémentées ; contrôles CI | Revue manuelle seule ou outil unique : couverture moins complète des frontières et cycles. |

## Workspace cible

- dice-app : application autonome et racine de composition.
- dice-contracts : modèles RollRequest, RollResult et ports DiceRollerPort, DiceAnimationPort.
- dice-application : orchestration et état du lancer, sans Angular.
- dice-angular : tokens, factories et providers d'intégration.
- dice-ui : formulaire, validation ergonomique, affichage, événements hôte.
- dice-adapter-http : HttpClient, DTO REST et mapping.
- dice-adapter-capacitor : pont natif et mapping.
- dice-animation : rendu Three.js et stratégie de présentation de secours.

Les bibliothèques sont créées selon les besoins. Les répertoires internes suivent leurs responsabilités (models/ports, services/state, tokens/providers/factories, fonctionnalités UI, dto/mappers/adapters, scène/rendu). Les tests unitaires *.spec.ts sont proches du code ; les tests end-to-end sont séparés. Aucun répertoire générique sans responsabilité définie. Les consommateurs passent par public-api.ts et les points d'entrée publics.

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
| dice-animation | dice-contracts, dice-angular |
| dice-app | Toutes les bibliothèques ci-dessus |

Le cœur ne dépend ni d'Angular, ni de Capacitor, ni de Three.js. Aucun cycle ni import profond entre bibliothèques. ESLint fournit un retour rapide sur les imports ; Dependency Cruiser contrôle le graphe résolu, y compris les alias et imports relatifs selon configuration. Les règles et leur efficacité seront testées lors de l'implémentation. Les contrôles globaux sont exécutés avant intégration et en CI, sans imposer leur exécution à chaque microcycle TCRDD.

## Composition et cycle de vie

Chaque hôte sélectionne explicitement le moteur HTTP ou Capacitor et l'adaptateur d'animation. Les fonctions de configuration (noms indicatifs : provideDiceRoller, provideHttpDiceRoller, provideCapacitorDiceRoller, provideThreeJsDiceAnimation) facilitent cet assemblage. Les tokens Angular restent hors des contrats purs. La factory construit le service avec ses ports. Le service avec état, le formulaire et la scène d'animation sont isolés par instance de composant ; les adaptateurs sans état et leur configuration peuvent être partagés. Ne pas fournir un service applicatif avec état comme singleton global.

Le service empêche les lancers concurrents dans une même instance, obtient le résultat définitif du moteur Java, le conserve et orchestre l'animation. Une erreur de tirage est distincte d'une erreur de rendu : cette dernière ne change pas le résultat et entraîne une présentation de secours. L'UI émet le résultat une seule fois vers l'hôte. Aucun retry automatique du POST. L'hôte conserve le contexte métier et la difficulté.

## Contrats et distribution

Les DTO REST restent internes à dice-adapter-http, distincts des modèles applicatifs et du contrat natif. OpenAPI reste la référence du transport REST ; des tests de conformité doivent limiter les divergences. Une génération de types seule (par exemple openapi-typescript) pourra remplacer les DTO manuels sans modifier les frontières. Les types statiques ne valident pas le JSON à l'exécution.

Les bibliothèques distribuables utilisent des points d'entrée publics et une version commune. Développement local avant publication GitHub Packages ; automatisation GitHub Actions et peerDependencies adaptées lors de la mise en place de la distribution.

## Conséquences et décisions restantes

Davantage de bibliothèques et de configuration, en échange d'une isolation testable, de la réutilisation et de la possibilité de remplacer les adaptateurs. Développement TDD/TCRDD. Aucun workspace ni outil n'est installé par cet ADR. Versions, signatures exactes, notification d'état, validation JSON à l'exécution, détails d'animation, compatibilité Android et stratégie de tests restent à préciser. Persistance hors V1.
