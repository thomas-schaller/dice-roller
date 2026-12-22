# @thomas-schaller/dice-adapter-capacitor

Adaptateur du plugin DiceRoller : DTO natif, validation des données inconnues, délai et annulation logique. Aucun repli HTTP sur le Web.

Version commune : 0.1.0. Compilation : Angular Package Format, compilation partielle.

Depuis le workspace :

```bash
pnpm --filter @thomas-schaller/dice-adapter-capacitor... build
pnpm test:project dice-adapter-capacitor
```

Les imports entre bibliothèques passent exclusivement par les noms de packages.
Les liens pnpm visent les sorties `dist/` ; reconstruire une dépendance modifiée
avant de tester ses consommateurs.

Voir le [guide d’intégration V1](../../../documentation/frontend/integration-v1.md)
pour les API, compositions, événements, limites et commandes de vérification.
