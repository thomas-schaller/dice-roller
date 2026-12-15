# Modèle métier

## Valeurs et résultats

```mermaid
classDiagram
    class DiceExpression {
        +int modifier
    }
    class DiceGroup {
        +int quantity
    }
    class DiceType {
        +int faces
    }
    class RollResult {
        +UUID id
        +int modifier
        +long total()
    }
    class DiceGroupResult {
        +List~Integer~ values
        +long subtotal()
    }
    DiceExpression "1" *-- "1..*" DiceGroup : groups
    DiceGroup --> "1" DiceType : type
    RollResult "1" *-- "1..*" DiceGroupResult : groups
    DiceGroupResult --> "1" DiceType : type
```

Les collections sont immuables et ordonnées. Chaque groupe produit exactement autant de valeurs que sa quantité. Une valeur appartient à l’intervalle fermé de 1 au nombre de faces. Les adaptateurs exposent le champ faces à plat. Le service crée un identifiant par lancer.

Le sous-total est la somme des faces du groupe. Le total additionne les sous-totaux et applique le modificateur signé une seule fois. Un total négatif reste valide.

## Cas d’utilisation

```mermaid
classDiagram
    class RollDiceUseCase {
        <<interface>>
        +roll(DiceExpression expression) RollResult
    }
    class RollDiceService
    class RandomNumberPort {
        <<interface>>
        +generate(int faces) int
    }
    class SecureRandomAdapter
    RollDiceUseCase <|.. RollDiceService
    RollDiceService --> RandomNumberPort
    RandomNumberPort <|.. SecureRandomAdapter
    RollDiceUseCase ..> DiceExpression
    RollDiceUseCase ..> RollResult
```

## Exemples de validation

| Demande | Tirage imposé | Attendu |
| --- | --- | --- |
| 2d6 + 1d8 + 3 | 4, 5, 7 | Groupes [4, 5] et [7], total 19 |
| 1d4 − 3 | 1 | Total −2 |
| 1d100 | 100 | Valeur 100, affichage 00 et 0 |
| Aucun groupe ou 0d6 | Aucun | Rejet avant tout tirage |

Les bornes proposées dans le contrat limitent le travail à 20 groupes de 100 dés chacun. Le rendu peut regrouper les dés par lots sans modifier le tirage.
