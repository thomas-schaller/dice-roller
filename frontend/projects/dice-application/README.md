# @thomas-schaller/dice-application

Orchestration sans Angular : validation requête/réponse, état observable par instance, absence de concurrence et de retry, annulation, délais et conservation du dernier résultat.

Version commune : 0.1.0. Compilation : TypeScript pur, ESM et déclarations de types.

Depuis le workspace :

```bash
pnpm --filter @thomas-schaller/dice-application... build
pnpm test:project dice-application
```

Les imports entre bibliothèques passent exclusivement par les noms de packages.
Les liens pnpm visent les sorties `dist/` ; reconstruire une dépendance modifiée
avant de tester ses consommateurs.

Voir le [guide d’intégration V1](../../../documentation/frontend/integration-v1.md)
pour les API, compositions, événements, limites et commandes de vérification.
