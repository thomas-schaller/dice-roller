# @thomas-schaller/dice-contracts

Modèles de demande/résultat profondément immuables, ports de lancer et de présentation, erreurs publiques et validation structurelle des frontières.

Version commune : 0.1.0. Compilation : TypeScript pur, ESM et déclarations de types.

Depuis le workspace :

```bash
pnpm --filter @thomas-schaller/dice-contracts... build
pnpm test:project dice-contracts
```

Les imports entre bibliothèques passent exclusivement par les noms de packages.
Les liens pnpm visent les sorties `dist/` ; reconstruire une dépendance modifiée
avant de tester ses consommateurs.

Voir le [guide d’intégration V1](../../../documentation/frontend/integration-v1.md)
pour les API, compositions, événements, limites et commandes de vérification.
