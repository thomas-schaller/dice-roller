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

```mermaid
flowchart TD
    W["dice-adapter-rest · contrôleur"] --> I
    P["android/dice-plugin"] --> I
    subgraph APP["dice-application"]
        I["RollDiceUseCase"] --> S["RollDiceService"]
        S --> R["RandomNumberPort"]
        S -. historique futur .-> H["RollHistoryPort"]
    end
    S --> D["dice-domain · expressions et résultats"]
    A["dice-adapter-random · SecureRandom"] -.-> R
    B["dice-adapter-persistence"] -.-> H
```

Sur le serveur, **dice-bootstrap** assemble les adaptateurs Spring Boot. Sur le téléphone, **android/app** embarque le frontend et charge **dice-plugin**. Le plugin assemble les mêmes JAR de domaine, d’application et de tirage, sans serveur local. Gradle pourra résoudre ces artefacts après publication Maven. Vérifier la compatibilité des API Java sur la version Android minimale retenue.

Les deux adaptateurs entrants convertissent les données en objets métier. Le domaine ne dépend ni de Spring, ni de Jackson, ni du SDK Android. L’historique est facultatif et hors du premier contrat REST.
