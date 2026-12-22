# @thomas-schaller/dice-ui

Composant standalone DiceRoller : formulaire à un groupe, rendu SVG des sept types, D100 en deux D10, thèmes par variables CSS, français/anglais et événements publics. DiceUi reste un composant de projection compatible avec le squelette initial.

Version commune : 0.1.0. Compilation : Angular Package Format, compilation partielle.

Depuis le workspace :

```bash
pnpm --filter @thomas-schaller/dice-ui... build
pnpm test:project dice-ui
```

Les imports entre bibliothèques passent exclusivement par les noms de packages.
Les liens pnpm visent les sorties `dist/` ; reconstruire une dépendance modifiée
avant de tester ses consommateurs.

Voir le [guide d’intégration V1](../../../documentation/frontend/integration-v1.md)
pour les API, compositions, événements, limites et commandes de vérification.
