# Composants

## Frontend partagé

Les flèches pleines indiquent les appels. Les flèches en pointillé indiquent les implémentations fournies par injection.

```mermaid
flowchart TD
    C["Carnet d’aventure"] --> U
    G["Gestion-personnage"] --> U
    A["dice-app · Web ou Android"] --> U
    U["dice-ui · DiceRollerComponent"] --> R["DiceRollerPort"]
    U --> V["DiceAnimationPort"]
    H["dice-adapter-http"] -.-> R
    P["dice-adapter-capacitor"] -.-> R
    T["dice-animation · Three.js ou 2D"] -.-> V
    H --> S["POST /api/v1/rolls"]
    P --> J["DicePlugin.roll"]
```

Le projet `dice-contracts` porte les deux ports TypeScript, les jetons d’injection et les types RollRequest et RollResult. Chaque hôte choisit son adaptateur au démarrage. Le composant reste indépendant de HttpClient et de Capacitor.

## Moteur Java

Le domaine, la couche application et l'adaptateur REST sont implémentés. L'assemblage serveur est également implémenté ; Android et le frontend représentent la cible.

```mermaid
flowchart TD
    W["dice-adapter-rest (implémenté)"] --> I
    P["android/dice-plugin (prévu)"] --> I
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

Sur le serveur, dice-bootstrap assemble les composants Spring Boot. Sur Android, le plugin Capacitor utilisera le domaine et la couche application sans serveur local. La compatibilité des API Java avec Android reste à vérifier. L'historique est facultatif et hors V1.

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
