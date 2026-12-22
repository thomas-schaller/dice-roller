# @thomas-schaller/dice-adapter-http

Adaptateur HttpClient pour POST /rolls, URL de base obligatoire, DTO interne, validation de réponse, normalisation des erreurs et annulation de la souscription. Aucun retry automatique.

Version commune : 0.1.0. Compilation : Angular Package Format, compilation partielle.

Depuis le workspace :

```bash
pnpm --filter @thomas-schaller/dice-adapter-http... build
pnpm test:project dice-adapter-http
```

Les imports entre bibliothèques passent exclusivement par les noms de packages.
Les liens pnpm visent les sorties `dist/` ; reconstruire une dépendance modifiée
avant de tester ses consommateurs.

Voir le [guide d’intégration V1](../../../documentation/frontend/integration-v1.md)
pour les API, compositions, événements, limites et commandes de vérification.
