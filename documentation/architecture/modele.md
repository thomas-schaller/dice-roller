# Modèle métier

## Domaine implémenté

```mermaid
classDiagram
    class DiceType {
        <<enumeration>>
        D4
        D6
        D8
        D10
        D12
        D20
        D100
        +getFaces() int
        +getMinValue() int
        +getMaxValue() int
        +fromFaces(int faces) DiceType
    }
    class RandomGenerator {
        <<interface>>
        +nextInt(int origin, int bound) int
    }
    class Dice {
        +getDiceType() DiceType
        +roll() int
    }
    class DiceGroup {
        -int quantity
        -int modifier
        +MAX_QUANTITY = 100
        +roll() DiceGroupResult
    }
    class DiceExpression {
        +MAX_GROUPS = 20
        +roll() DiceExpressionResult
    }
    class DiceGroupResult {
        <<record>>
        +results() int[]
        +modifier() int
        +type() DiceType
        +sum() long
        +total() long
    }
    class DiceExpressionResult {
        <<record>>
        +results() List~DiceGroupResult~
        +total() long
    }
    Dice --> DiceType
    Dice --> RandomGenerator : injecté
    DiceGroup --> Dice
    DiceExpression "1" --> "1..20" DiceGroup : liste ordonnée
    DiceGroup ..> DiceGroupResult : produit
    DiceExpression ..> DiceExpressionResult : produit
    DiceExpressionResult "1" --> "1..20" DiceGroupResult : liste ordonnée
    DiceGroupResult --> DiceType
```

## Invariants

- Types autorisés : D4, D6, D8, D10, D12, D20 et D100. Le D100 est un seul dé logique de 0 à 99 ; le D10 va de 0 à 9.
- Chaque groupe contient de 1 à 100 dés du même type et un modificateur signé int (0 par défaut).
- Une expression contient de 1 à 20 groupes, soit au plus 2 000 dés.
- Chaque valeur appartient à [minValue, maxValue] : D10 [0, 9], D100 [0, 99], autres dés [1, faces]. Le générateur reçoit minValue et maxValue + 1 (borne supérieure exclusive).
- Les résultats respectent les mêmes limites quantitatives. Les références obligatoires et les éléments nuls sont rejetés.
- Les listes sont copiées et non modifiables ; les tableaux de résultats sont copiés à la construction et à la lecture.
- La somme brute et le total sont des long. Le total d'un groupe vaut somme + modificateur ; le total de l'expression additionne les totaux des groupes. Zéro et les totaux négatifs sont valides.

## Égalité structurelle

| Classe | Critères |
| --- | --- |
| Dice | Type uniquement ; générateur exclu |
| DiceGroup | Dé, quantité et modificateur |
| DiceExpression | Liste ordonnée des groupes |
| DiceGroupResult | Type, modificateur et multiensemble des valeurs (ordre ignoré, occurrences conservées) |
| DiceExpressionResult | Liste ordonnée des résultats de groupes |

Les valeurs individuelles restent dans l'ordre du tirage pour l'animation. Deux groupes de résultats de même somme ne sont pas nécessairement égaux. Les hashCode respectent les contrats d'égalité.

## Exemples

| Expression | Valeurs | Total |
| --- | --- | --- |
| (3D6 + 2) + (2D8 - 1) | [3,2,5], [7,4] | 22 |
| 1D4 - 3 | [1] | -2 |
| 1D100 | [99] | 99 |
| 1D10 + 1D100 | [0], [0] | 0 |

## Couche application (implémentée)

```mermaid
classDiagram
    class DiceExpressionUseCase {
        <<interface>>
        +roll(DiceExpressionCommand command) DiceExpressionResult
    }
    class DiceExpressionService {
        -RandomGenerator randomGenerator
        +DiceExpressionService(RandomGenerator randomGenerator)
        +roll(DiceExpressionCommand command) DiceExpressionResult
        -toDiceGroup(DiceGroupCommand command) DiceGroup
    }
    class DiceExpressionCommand {
        <<record>>
        +groups() List~DiceGroupCommand~
    }
    class DiceGroupCommand {
        <<record>>
        +type() DiceType
        +quantity() int
        +modifier() int
    }
    class DiceExpression
    class DiceGroup
    class Dice
    class DiceType
    class DiceExpressionResult
    class RandomGenerator {
        <<interface>>
    }
    DiceExpressionService ..|> DiceExpressionUseCase
    DiceExpressionUseCase ..> DiceExpressionCommand
    DiceExpressionUseCase ..> DiceExpressionResult
    DiceExpressionCommand "1" --> "0..*" DiceGroupCommand : liste ordonnée
    DiceGroupCommand --> DiceType
    DiceExpressionService --> RandomGenerator : injecté
    DiceExpressionService ..> DiceExpression : construit
    DiceExpressionService ..> DiceGroup : construit
    DiceExpressionService ..> Dice : construit
```

Les commandes sont des records. DiceExpressionCommand effectue une copie défensive de sa liste avec List.copyOf, qui rejette les listes et éléments nuls. Son égalité est structurelle et ordonnée ; DiceGroupCommand utilise l'égalité des trois composants du record. Les contraintes métier (type obligatoire, quantité, nombre de groupes) sont vérifiées par les objets du domaine lors de leur construction, pas dupliquées dans les commandes.

DiceExpressionService rejette un générateur nul à la construction. Une commande nulle est rejetée lors de son utilisation. Le service construit tous les groupes et l'expression avant le premier tirage ; une commande invalide ne consomme donc aucune valeur aléatoire. Les exceptions du domaine sont propagées sans transformation. Aucun UUID ni modificateur global n'existe dans le modèle actuel.

## Adaptateur REST (implémenté)

```mermaid
classDiagram
    class DiceExpressionController {
        -DiceExpressionUseCase useCase
        -DiceExpressionRestMapper mapper
        +roll(DiceExpressionRequest request) DiceExpressionResponse
    }
    class DiceExpressionRestMapper {
        +toCommand(DiceExpressionRequest request) DiceExpressionCommand
        +toResponse(DiceExpressionResult result) DiceExpressionResponse
    }
    class DiceGroupRequest {
        <<record>>
        +faces() int
        +quantity() int
        +modifier() Integer
    }
    class DiceExpressionRequest {
        <<record>>
        +groups() List~DiceGroupRequest~
    }
    class DiceGroupResponse {
        <<record>>
        +faces() int
        +values() List~Integer~
        +modifier() int
        +total() long
    }
    class DiceExpressionResponse {
        <<record>>
        +groups() List~DiceGroupResponse~
        +total() long
    }
    class RestExceptionHandler {
        +handleIllegalArgumentException(IllegalArgumentException exception) ProblemDetail
        +handleHttpMessageNotReadableException(HttpMessageNotReadableException exception) ProblemDetail
    }
    DiceExpressionController --> DiceExpressionUseCase
    DiceExpressionController --> DiceExpressionRestMapper
    DiceExpressionController ..> DiceExpressionRequest
    DiceExpressionController ..> DiceExpressionResponse
    DiceExpressionRequest --> DiceGroupRequest
    DiceExpressionResponse --> DiceGroupResponse
    DiceExpressionRestMapper ..> DiceExpressionCommand
    DiceExpressionRestMapper ..> DiceExpressionResult
    RestExceptionHandler ..> ProblemDetail
```

Les listes des DTO sont copiées défensivement. Le constructeur de DiceGroupRequest normalise le modificateur nul à zéro ; le mapper le convertit en int. Les contraintes métier restent dans le domaine. Les réponses conservent l'ordre des groupes et des valeurs, sans exposer la somme brute.

## Racine de composition Spring Boot (implémentée)

```mermaid
classDiagram
    class DiceRollerApplication {
        +main(String[] args)$ void
    }
    class DiceConfiguration {
        +randomGenerator() RandomGenerator
        +diceExpressionUseCase(RandomGenerator randomGenerator) DiceExpressionUseCase
        +diceExpressionRestMapper() DiceExpressionRestMapper
    }
    class RandomGenerator {
        <<interface>>
    }
    class Random
    class DiceExpressionUseCase {
        <<interface>>
    }
    class DiceExpressionService
    class DiceExpressionRestMapper
    class DiceExpressionController
    class RestExceptionHandler
    DiceRollerApplication ..> DiceConfiguration : Import
    DiceRollerApplication ..> DiceExpressionController : Import
    DiceRollerApplication ..> RestExceptionHandler : Import
    DiceConfiguration ..> Random : crée
    DiceConfiguration ..> DiceExpressionService : crée
    DiceConfiguration ..> DiceExpressionRestMapper : crée
    Random ..|> RandomGenerator
    DiceExpressionService ..|> DiceExpressionUseCase
    DiceExpressionService --> RandomGenerator
    DiceExpressionController --> DiceExpressionUseCase
    DiceExpressionController --> DiceExpressionRestMapper
```

DiceRollerApplication appelle SpringApplication.run. DiceConfiguration déclare les trois méthodes @Bean ; le conteneur Spring résout les dépendances des composants importés. Les beans sont singleton par défaut. Le générateur Random est partagé et thread-safe ; les objets représentant chaque lancer sont construits dans le service.

## Modèle applicatif frontend (cible conceptuelle)

```mermaid
classDiagram
    class DiceRollerPort {
        <<interface>>
        +roll(request, signal) Promise~RollResult~
    }
    class DiceAnimationPort {
        <<interface>>
        +animate(result, signal) Promise~void~
    }
    class RollRequest {
        +readonly groups
    }
    class RollResult {
        +readonly groups
        +readonly total
    }
    class DiceGroupRequest {
        +readonly faces
        +readonly quantity
        +readonly modifier
    }
    class DiceGroupResult {
        +readonly faces
        +readonly values
        +readonly modifier
        +readonly total
    }
    class DiceRollerError {
        +readonly code
        +readonly parameters
        +cause
    }
    class DiceRollerService {
        -operationId
        -AbortController controller
    }
    RollRequest --> DiceGroupRequest
    RollResult --> DiceGroupResult
    DiceRollerService ..> DiceRollerError
    class RollState
    class DiceRollerComponent
    class HttpDiceRollerAdapter
    class CapacitorDiceRollerAdapter
    class DiceAnimationAdapter
    DiceRollerService --> DiceRollerPort
    DiceRollerService --> DiceAnimationPort
    DiceRollerService --> RollState
    DiceRollerPort ..> RollRequest
    DiceRollerPort ..> RollResult
    DiceRollerComponent --> DiceRollerService
    HttpDiceRollerAdapter ..|> DiceRollerPort
    CapacitorDiceRollerAdapter ..|> DiceRollerPort
    DiceAnimationAdapter ..|> DiceAnimationPort
```

Le service est instancié par lanceur, orchestre le tirage puis l'animation et conserve le résultat. Les états indicatifs sont IDLE, ROLLING, ANIMATING, COMPLETED, FAILED et CANCELLED ; les transitions et signatures exactes restent à définir. Une erreur d'animation ne transforme pas un tirage réussi en échec. Les règles de calcul restent dans Java. Voir l'[ADR 0004](../adr/0004-architecture-hexagonale-frontend.md).

Les classes du diagramme frontend représentent des contrats conceptuels (interfaces readonly et factories immuables pour les données), pas des classes TypeScript imposées. Les ports acceptent AbortSignal ; les signatures exactes restent à finaliser. Les erreurs normalisées portent des codes et paramètres structurés, avec cause technique. Le domaine Java reste l'autorité ; ses futures exceptions métier ne sont pas représentées comme implémentées. Voir [ADR 0007](../adr/0007-contrats-typescript-et-communication.md).

## Contrat public du composant (cible ADR 0008)

```mermaid
classDiagram
    class DiceRollerComponent {
        +request RollRequest
        +editable boolean
        +autoRoll boolean
        +rolled RollResult
        +rollFailed DiceRollerError
        +cancelled void
    }
    DiceRollerComponent --> DiceRollerService
```

Entrées et événements conceptuels, non signatures finales. Un seul groupe dans l'UI ; validation stricte de editable et autoRoll.

## Adaptateurs de présentation (cible ADR 0009)

```mermaid
classDiagram
    DiceAnimationPort <|.. NoOpDiceAnimationAdapter
    DiceAnimationPort <|.. SvgDiceAnimationAdapter
    DiceAnimationPort <|.. ThreeJsDiceAnimationAdapter
```

Seul l'adaptateur sans animation est nécessaire initialement. Les deux autres sont des évolutions, non implémentées.
