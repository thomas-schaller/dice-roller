# Composants

## Frontend partagé (cible)

Les flèches représentent les dépendances directes autorisées principales ; la matrice exhaustive figure dans l'[ADR 0004](../adr/0004-architecture-hexagonale-frontend.md).

```mermaid
flowchart TD
    H["Hôtes : dice-app, dice-android, Carnet d’aventure, Gestion-personnage"] --> U["dice-ui"]
    H --> N["dice-angular"]
    H --> R["dice-adapter-http"]
    H --> C["dice-adapter-capacitor"]
    H --> V["dice-animation"]
    U --> N
    U --> A["dice-application"]
    N --> A
    N --> K["dice-contracts"]
    A --> K
    U --> K
    R --> K
    C --> K
    V --> K
    R --> N
    C --> N
    R --> S["REST Spring Boot"]
    C --> J["DicePlugin Java"]
    V -. évolution ultérieure .-> T["Three.js"]
```

Les hôtes choisissent les adaptateurs et les assemblent explicitement. Les contrats et l'application restent indépendants d'Angular ; les tokens et factories sont dans dice-angular. Le service applicatif avec état et la scène sont propres à chaque instance du lanceur. Les DTO REST restent internes à l'adaptateur HTTP. ESLint et Dependency Cruiser contrôleront les frontières, les imports internes et les cycles.

Dice-app est le banc d’essai de développement et de tests ; dice-android est une racine de composition dédiée, indépendante de dice-app, avec adaptateur Capacitor et ressources embarquées. Priorité : Carnet d’aventure, puis Android hors connexion, puis refonte et intégration de Gestion-personnage. Dice-ui utilise HTML natif et Angular CDK selon les besoins, avec variables CSS publiques et sans Angular Material. Le rendu initial HTML/SVG appartient à dice-ui. Three.js et sa configuration graphique sont reportés (ADR 0009).

## Moteur Java

Le domaine, la couche application et l'adaptateur REST sont implémentés. L'assemblage serveur est également implémenté ; Android et le frontend représentent la cible.

```mermaid
flowchart TD
    W["dice-adapter-rest (implémenté)"] --> I
    P["Plugin Capacitor (prototype implémenté)"] --> I
    subgraph APP["dice-application (implémenté)"]
        I["DiceExpressionUseCase"]
        S["DiceExpressionService"] -. implémente .-> I
        I --> C["DiceExpressionCommand"]
        C --> GC["DiceGroupCommand"]
        S --> C
    end
    S --> E
    S --> G
    S --> D
    subgraph DOM["dice-domain (implémenté)"]
        E["DiceExpression"] --> G["DiceGroup"]
        G --> D["Dice"]
        E --> ER["DiceExpressionResult"]
        G --> GR["DiceGroupResult"]
    end
    I --> ER
    S --> R["RandomGenerator (JDK)"]
    D --> R
    B["dice-bootstrap (implémenté) ou assemblage Android (prévu)"] -. injection .-> S
    B -. fournit .-> R
```

Le port entrant reçoit une commande applicative et retourne le résultat du domaine. Le service construit les objets métier et leur transmet le générateur injecté. Les règles métier restent dans dice-domain. Les deux modules ne dépendent ni de Spring, ni de Jackson, ni du SDK Android.

Le générateur de production est fourni directement par dice-bootstrap côté serveur (java.util.Random, thread-safe) et sera fourni par l'assemblage du plugin côté Android. Aucun module adaptateur aléatoire dédié ni RandomNumberPort personnalisé n'est nécessaire.

Sur le serveur, dice-bootstrap assemble les composants Spring Boot. Sur Android, le prototype Capacitor utilise déjà le domaine et la couche application sans serveur local. Le pont natif et les modules partagés ont été validés sur téléphone API 36. Android 15 (API 35) est le minimum déclaré ; les versions antérieures sont hors du périmètre actuel, et un essai sur API 35 reste à faire. L’application finale et son intégration Angular restent à réaliser. L'historique est facultatif et hors V1.

## Adaptateur REST (implémenté)

```mermaid
flowchart TD
    H["Client HTTP"] --> C["DiceExpressionController"]
    C --> M["DiceExpressionRestMapper"]
    C --> I["DiceExpressionUseCase"]
    M --> D["DTO REST"]
    M --> T["DiceType et résultats du domaine"]
    M --> A["Commandes applicatives"]
    C -. exceptions .-> E["RestExceptionHandler"]
    E --> P["ProblemDetail HTTP 400"]
    B["dice-bootstrap (implémenté)"] -. injection .-> C
    B -. injection .-> I
```

Les erreurs de lecture JSON sont également traitées par RestExceptionHandler via Spring MVC. Aucun calcul métier n'est effectué dans l'adaptateur.

## Assemblage serveur (implémenté)

```mermaid
flowchart TD
    B["DiceRollerApplication"] -->|Import| C["DiceConfiguration"]
    B -->|Import| R["DiceExpressionController"]
    B -->|Import| E["RestExceptionHandler"]
    B -->|Auto-configuration| W["Spring MVC / Jackson / Tomcat"]
    C -->|Bean| G["RandomGenerator : Random"]
    C -->|Bean| S["DiceExpressionUseCase : DiceExpressionService"]
    C -->|Bean| M["DiceExpressionRestMapper"]
    S --> G
    R --> S
    R --> M
    W --> R
    W --> E
```

Le module bootstrap dépend de dice-adapter-rest et dice-application ; le domaine est accessible transitivement. Aucun module partagé ne dépend de bootstrap. Le serveur est empaqueté en JAR autonome. L'assemblage explicite des composants applicatifs est documenté dans l'[ADR 0003](../adr/0003-assemblage-explicite-spring-boot.md).

## Choix technologiques frontend

Voir [ADR 0005](../adr/0005-choix-technologiques-frontend.md). Les racines de composition dice-app et dice-android utilisent CSR et zoneless ; les bibliothèques restent compatibles avec les hôtes Zone.js et, lorsque pertinent, SSR. Les Signals restent dans l'intégration Angular et l'UI ; le cœur TypeScript demeure indépendant d'Angular. Les contrats publics de thème CSS et de traduction française/anglaise appartiennent à dice-ui. Les contrôles ESLint et Dependency Cruiser complètent les frontières du diagramme ; Prettier et Stylelint complètent l'outillage de qualité. Aucun changement de dépendance inter-projets n'est introduit.

## Stratégie de tests frontend (cible)

Voir [ADR 0006](../adr/0006-strategie-tests-frontend.md). Tests unitaires purs Vitest pour le cœur, TestBed zoneless ciblé pour Angular, Harnesses publics dice-ui/testing et fakes dice-application/testing réservés aux tests et compositions dédiées. HttpTestingController pour HTTP, conformité OpenAPI et Playwright avec moteur fake ou backend réel. Tests Android spécialisés ultérieurs. ESLint et Dependency Cruiser vérifient les frontières et leurs règles sont elles-mêmes testées. CI orchestrée et protection de main prévues ; aucune configuration opérationnelle n'est présumée.

## Communication et déploiement (cible ADR 0007)

Les flèches suivantes représentent les interactions à l'exécution, pas les dépendances de compilation.

```mermaid
flowchart TD
    U["dice-ui : Signals et traduction"] --> N["dice-angular : notifications"]
    N --> A["dice-application : Promise, état, timeout, annulation"]
    A --> P["DiceRollerPort"]
    A --> V["DiceAnimationPort"]
    P -. HTTP .-> H["Adaptateur HTTP : RxJS"]
    P -. local .-> C["Adaptateur Capacitor"]
    V -. V1 .-> O["Adaptateur sans animation"]
    V -. ultérieur .-> T["Three.js"]
    U --> SVG["HTML/SVG statique"]
    H --> X["Proxy Angular ou reverse proxy HTTPS"]
    X --> R["Spring Boot REST"]
    R --> J["Moteur Java partagé"]
    C --> J
```

L'hôte injecte la configuration HTTP ; les adaptateurs valident et normalisent les échanges. Le cœur contrôle leur intégrité et conserve le résultat accepté. Le reverse proxy est privilégié en production ; CORS optionnel et désactivé par défaut. Les codes métier Java et ProblemDetail enrichi sont une évolution prévue, non implémentée. Voir [ADR 0007](../adr/0007-contrats-typescript-et-communication.md).

## Progression du rendu (cible)

```mermaid
flowchart LR
    A[DiceAnimationPort] -. V1 .-> B[NoOpDiceAnimationAdapter]
    A -. étape 2 .-> C[SvgDiceAnimationAdapter]
    A -. étape 3 .-> D[ThreeJsDiceAnimationAdapter]
    U[dice-ui] --> S[SVG statique et texte]
```

Les flèches du port indiquent les implémentations sélectionnées par l'hôte, pas des dépendances du cœur. Noms indicatifs.

## Distribution et composition Android (cible ADR 0010)

```mermaid
flowchart TD
    M[Modules Maven Java partagés] --> P[GitHub Packages Maven]
    P --> G[Gradle et plugin Capacitor]
    M --> B[Bootstrap Spring Boot]
    B --> J[JAR autonome / Releases]
    B --> D[Image Docker / GHCR]
    L[Bibliothèques Angular] --> N[GitHub Packages npm]
    L --> C[Build CSR dice-android]
    C --> A[APK signé / Releases]
    G --> A
```

L'APK embarque le moteur natif et les ressources statiques, sans appel REST ni serveur local. Le prototype a validé le moteur natif sur API 36, avec un minimum déclaré à 35 ; voir le [bilan et les limites](../../prototypes/android-compatibility/README.md). Les canaux de publication et l’APK release restent des cibles.

## Squelettes et packaging W03

Les sept bibliothèques et les deux hôtes sont créés dans `frontend/projects/`.
`dice-animation` est une bibliothèque TypeScript sans Angular et dépend uniquement
de `dice-contracts` ; les providers Angular de présentation seront assemblés
par les hôtes. Le packaging pnpm/ESM/APF et les imports publics sont validés par
un consommateur externe ; les implémentations fonctionnelles et les contrôles
architecturaux automatisés restent à réaliser.

## Composant SVG mutualisé S11 (cible validée)

Voir [ADR 0012](../adr/0012-composant-svg-dice-face.md).

```mermaid
flowchart TD
    W[dice-app] --> U["dice-ui : DiceFace"]
    M[dice-android] --> U
    R["dice-ui : DiceRoller"] -. intégration prévue .-> U
    U --> K["dice-contracts : DiceType, DICE_BOUNDS"]
```

DiceFace est un composant standalone de présentation, sans dépendance directe aux services applicatifs ou adaptateurs. Les hôtes et DiceRoller peuvent le réutiliser. Aucun nouveau module ni changement des frontières existantes.
