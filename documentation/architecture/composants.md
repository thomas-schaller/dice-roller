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

Le domaine est implémenté ; les autres composants du diagramme représentent la cible à concevoir.

```mermaid
flowchart TD
    W["dice-adapter-rest (prévu)"] --> I
    P["android/dice-plugin (prévu)"] --> I
    subgraph APP["dice-application (prévu)"]
        I["Port entrant à définir"] --> S["Service de lancer"]
    end
    S --> E
    subgraph DOM["dice-domain (implémenté)"]
        E["DiceExpression"] --> G["DiceGroup"]
        G --> D["Dice"]
        D --> R["RandomGenerator (JDK)"]
        E --> ER["DiceExpressionResult"]
        G --> GR["DiceGroupResult"]
    end
    B["Assemblage serveur ou Android (prévu)"] -. injection .-> D
```

Le domaine ne dépend ni de Spring, ni de Jackson, ni du SDK Android. RandomGenerator est une interface du JDK injectée dans Dice. La nécessité d'un adaptateur aléatoire spécifique reste à confirmer ; aucun RandomNumberPort personnalisé n'est implémenté.

Sur le serveur, dice-bootstrap assemblera les composants Spring Boot. Sur Android, le plugin Capacitor utilisera le domaine et la couche application sans serveur local. La compatibilité des API Java avec Android reste à vérifier. L'historique est facultatif et hors V1.
