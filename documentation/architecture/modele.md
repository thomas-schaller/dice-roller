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

- Types autorisés : D4, D6, D8, D10, D12, D20 et D100. Le D100 est un seul dé logique de 1 à 100.
- Chaque groupe contient de 1 à 100 dés du même type et un modificateur signé int (0 par défaut).
- Une expression contient de 1 à 20 groupes, soit au plus 2 000 dés.
- Chaque valeur appartient à [1, faces]. Le générateur reçoit les bornes 1 et faces + 1 (borne supérieure exclusive).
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
| 1D100 | [100] | 100 |

## Couche application (à concevoir)

Le cas d'utilisation de lancer orchestrera la création de l'expression et son exécution. Le contrat du port entrant, la fabrique éventuelle, la fourniture du RandomGenerator et un éventuel identifiant de lancer restent à valider. Aucun UUID ni modificateur global n'existe dans le domaine actuel.
