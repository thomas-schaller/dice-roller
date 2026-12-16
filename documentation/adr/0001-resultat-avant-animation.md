# ADR 0001 — Calculer le résultat avant l’animation

**Statut** — Accepté, approche B.

## Contexte

Un client REST sans écran doit pouvoir obtenir le même type de résultat qu’une application Android animée. Une simulation physique qui déduit les valeurs de la position finale rendrait le tirage dépendant du moteur graphique.

## Décision

Le moteur Java fixe toutes les valeurs. Le rendu associe chaque valeur à une orientation finale du modèle. La trajectoire et les rebonds peuvent varier. Accélérer, ignorer ou rejouer l’animation ne déclenche aucun nouveau tirage.

| Dé | Représentation | Lecture |
| --- | --- | --- |
| D4 | Tétraèdre | Sommet, selon la texture choisie |
| D6, D8, D12, D20 | Cube, octaèdre, dodécaèdre, icosaèdre | Face supérieure |
| D10 | Trapézoèdre pentagonal | 0 représente 10 sur un dé isolé |
| D100 | Deux D10 | Dizaines et unités, 00 et 0 représentent 100 |


Les seuls types métier autorisés en V1 sont D4, D6, D8, D10, D12, D20 et D100. Le D100 produit une seule valeur métier.

## Vérification

Pour chaque face, imposer la valeur au rendu et vérifier l’orientation finale. Couvrir les cas 1, 10 et 100 du D100. Simuler une perte du contexte WebGL et vérifier que l’hôte reçoit une seule fois le résultat initial.
