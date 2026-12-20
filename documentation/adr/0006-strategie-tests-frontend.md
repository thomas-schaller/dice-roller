# ADR 0006 — Stratégie de tests frontend

- Statut : accepté
- Date : 2026-12-20

## Contexte

Les ADR [0004](0004-architecture-hexagonale-frontend.md) et [0005](0005-choix-technologiques-frontend.md) définissent le workspace, les frontières et les technologies. Le backend Java est implémenté ; le frontend et Android restent à réaliser. Le développement suit TCRDD. Les décisions ci-dessous fixent la stratégie, non une configuration déjà opérationnelle.

## Décisions

### Q01 — Vitest

Vitest commun à toutes les bibliothèques : Node.js sans Angular ni DOM pour le cœur pur, environnement Angular adapté pour UI, injection et HTTP, navigateur réel pour WebGL lorsque nécessaire. Tests natifs Android distincts. Jasmine/Karma, Jest et Node Test Runner seuls sont écartés pour homogénéiser l'outillage.

### Q02 — TestBed ciblé

Instanciation directe des classes indépendantes d'Angular ; TestBed pour templates, injection, providers, réactivité et HTTP. Zoneless par défaut, tests ciblés de compatibilité Zone.js des hôtes sans dupliquer systématiquement les suites. Privilégier la stabilisation naturelle lorsque pertinente. Ni TestBed systématique ni exclusion totale de TestBed.

### Q03 — Component Harnesses

Harnesses CDK développés progressivement pour les interactions fonctionnelles réutilisables ; DOM direct pour les vérifications techniques simples. Distribuer les Harnesses via @thomas-schaller/dice-ui/testing, distinct de l'entrée de production. Les hôtes ne dépendent pas des sélecteurs internes. Ne pas imposer un Harness à chaque composant ; accessibilité et E2E restent complémentaires.

### Q04 — HTTP

Tests unitaires directs des mappers ; véritable HttpClient avec provideHttpClientTesting et HttpTestingController pour méthode, URL, corps, réponses, ProblemDetail, erreurs réseau, délais et absence de retry automatique. Vérifier les requêtes restantes après chaque test. Tests d'intégration avec Spring Boot réel. Pas de MSW initialement ; mock direct de HttpClient seul insuffisant.

### Q05 — E2E

Playwright pour le web : dice-app avec moteur fake déterministe, puis intégration avec backend Spring Boot réel. Vérifier les invariants des résultats aléatoires plutôt que des valeurs fixes. Tester les parcours, états, erreurs, indépendance des instances et présentation de secours selon les fonctionnalités validées. Tests WebGL ciblés en navigateur réel ; éviter les captures 3D systématiques instables. Vérifier la disponibilité WebGL en CI. L'émulation mobile web ne valide pas le pont natif : outillage Android spécialisé à choisir ultérieurement (Appium, Espresso ou UI Automator à étudier), avec tests hors connexion. Cypress, Selenium et WebdriverIO ne sont pas retenus comme outillage web principal.

### Q06 — Doublures

Mocks, stubs et spies Vitest locaux ; fakes déterministes et contrôlables développés progressivement pour les ports moteur et animation. Contrôler explicitement la résolution asynchrone, sans délais arbitraires ; isoler les instances entre tests. Ne pas dupliquer les règles Java. Distribuer fakes et builders réutilisables via @thomas-schaller/dice-application/testing, sans dépendance à Vitest ou Angular pour les fakes partagés. Réserver ces entrées aux tests et compositions dédiées de démonstration/test, jamais au build de production normal. Pas de bibliothèque de mocking supplémentaire.

### Q07 — Conformité OpenAPI

OpenAPI demeure l'unique référence REST ; DTO manuels isolés conformément à A07. Valider la spécification, les échanges Java et TypeScript, l'intégration réelle et les ruptures de contrat en CI. Une rupture intentionnelle nécessite validation et stratégie de versionnement. La conformité structurelle ne remplace pas les assertions métier. Sélectionner les validateurs compatibles avec la version réelle du contrat (Redocly CLI, Swagger Request Validator, Ajv et oasdiff sont des candidats, non des dépendances décidées). Pas de Pact ni Schemathesis initialement.

### Q08 — TCRDD

TCRDD = TCR + TDD ; préserver RED et vérifier la cause attendue de l'échec. Réutiliser git-gamble, sans scripts de réversion maison. Périmètres : microcycle ciblé, bibliothèque et consommateurs concernés, frontend complet (tests, typage, lint, format, architecture, build), système complet (Java, OpenAPI, intégration et E2E). Un test ciblé ne garantit pas l'absence de régression globale ; élargir régulièrement les suites. Attendre la fin des corrections IDE avant commit/réversion. Le développeur réalise les tests et implémentations fonctionnels ; ChatGPT contribue aux tests techniques/défensifs et d'intégration, à la revue et à la documentation, avec accord préalable pour les modifications du dépôt. Commandes exactes à vérifier à l'initialisation.

### Q09 — Couverture

V8 pour les environnements compatibles ; rapports text, HTML, LCOV et JSON summary, automatisés en CI. Istanbul uniquement si besoin ultérieur. Mesurer instructions, branches, fonctions et lignes ; privilégier les comportements spécifiés, notamment transitions, concurrence, erreurs, conservation du résultat et isolation des instances dans dice-application. Pas de seuil arbitraire initial ni de mesure obligatoire à chaque microcycle. Établir une référence puis introduire progressivement des seuils différenciés par bibliothèque. Pas de couverture différentielle obligatoire initialement.

### Q10 — Intégration continue

GitHub Actions : orchestrateur ci.yml et workflows réutilisables via workflow_call, introduits selon les modules disponibles (backend, frontend, OpenAPI, intégration, Android). Déclenchements conditionnels selon changements et dépendances ; vérifier les consommateurs affectés. Push : contrôles rapides pertinents ; PR : contrôles pertinents ; main et publication : suite complète disponible. Statut global obligatoire qui distingue succès, échec et étapes légitimement ignorées ; éviter qu'un workflow filtré laisse un contrôle obligatoire en attente. Versions alignées sur le développement, installation reproductible, caches Maven/pnpm/Gradle et autres caches si utiles. Rapports de tests, couverture, traces E2E et artefacts de build conservés selon besoin. Publication des packages distincte de la CI ordinaire.

Protéger main : PR obligatoires, CI verte avant fusion, pas de force push ni suppression ; pas d'approbation tierce obligatoire pour ce projet individuel. Appliquer le processus également aux modifications documentaires. Activer les règles lorsque les contrôles requis sont opérationnels, selon les possibilités du dépôt et de l'offre GitHub. Cet ADR ne modifie pas les paramètres GitHub.

### Q11 — Frontières architecturales

ESLint pour le retour local et Dependency Cruiser pour le graphe global, conformément à A09/T12. Règles bloquantes dès leur introduction progressive. Tester les configurations avec fixtures valides et invalides, isolées du graphe de production, notamment après mise à jour des outils. Vérifier les dépendances résolues, y compris les imports de types et alias selon configuration.

| Règle | Exigence |
| --- | --- |
| ARCH-01 | Matrice exhaustive des dépendances directes de l'ADR 0004 |
| ARCH-02 | Aucun cycle |
| ARCH-03 | Aucun Angular dans le cœur TypeScript |
| ARCH-04 | Aucun Three.js dans le cœur |
| ARCH-05 | Aucun Capacitor dans le cœur |
| ARCH-06 | DTO REST internes à l'adaptateur HTTP |
| ARCH-07 | Aucun couplage entre adaptateurs |
| ARCH-08 | Aucun couplage entre applications |
| ARCH-09 | Points d'entrée publics uniquement entre bibliothèques |
| ARCH-10 | Aucun import testing dans les entrées/builds de production normaux ; exception explicite pour compositions de test |
| ARCH-11 | Aucun import relatif entre bibliothèques |
| ARCH-12 | Sélection des adaptateurs concrets par les racines de composition |

ESLint à l'enregistrement ; vérifications globales avant intégration et en CI. Les tests de règles vérifient que les violations attendues sont détectées et les exemples conformes acceptés.

## Conséquences et travaux restants

- Maintenir les frontières de l'ADR 0004 ; les points d'entrée testing sont des API secondaires distinctes.
- Vérifier les versions, configurations Vitest/Angular, commandes git-gamble, validateurs OpenAPI, compatibilité WebGL et outils Android lors de l'implémentation.
- Définir les seuils de couverture à partir des mesures réelles ; aucun seuil numérique n'est fixé ici.
- Mettre en place les workflows et la protection technique de main progressivement. Aucun code, dépendance, workflow ou paramètre GitHub n'est créé par cet ADR.
- Les contrats asynchrones (C01), signatures, fonctionnalités et animation restent à décider.
