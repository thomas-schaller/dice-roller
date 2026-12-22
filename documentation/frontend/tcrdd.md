# Démarrer le développement fonctionnel TCRDD

## Périmètre

L’environnement est préparé pour écrire les tests et le code fonctionnels, en
respectant les ADR 0004 à 0008. Le moteur de dés reste en Java. Les scénarios
ajoutés ici sont techniques : Node sans DOM, injection Angular, projection UI,
interception HTTP, composition des hôtes et règles architecturales.

La configuration ne crée pas de contrats métier, de fakes fonctionnels ou de
services de lancer. Ces éléments seront développés progressivement par le
développeur, en commençant par dice-contracts et dice-application.

## Préparation initiale

Depuis `frontend/` :

```bash
nvm use
pnpm prepare:dev
pnpm exec playwright install chromium
```

La préparation installe avec le lockfile figé et compile les bibliothèques. Les
liens pnpm visent les sorties `dist/` : après changement d’une dépendance interne,
la reconstruire avant de tester ses consommateurs. Les tests d’un package ciblent
ses sources locales, sans forcer la recompilation globale à chaque microcycle.

Git-gamble 2.14.6 est disponible sur la machine de développement. Vérifier ailleurs :

```bash
git gamble --version
git gamble -h
```

`git gamble --help` tente ici d’ouvrir une page man absente ; `-h` affiche l’aide
courte utilisable. Ne pas substituer de scripts de réversion maison.

## Commandes ciblées

```bash
pnpm test:project dice-application
pnpm test:project dice-application 'nom du scénario'
pnpm watch:project dice-application
pnpm test:project dice-ui
pnpm watch:project dice-ui
```

Les trois packages purs utilisent Vitest avec environnement Node. Les six projets
Angular ont une cible de tests utilisant le builder officiel et TestBed, avec
Vitest/jsdom et compilation complète pour les tests. Les tests sont colocalisés
sous `src/`, suffixés `.spec.ts`, et exclus des sorties de bibliothèques.

Un package sans test échoue lorsqu’il est ciblé : il faut écrire son premier
scénario, pas activer `passWithNoTests`. La suite globale Angular découvre les
projets ayant effectivement des scénarios ; elle n’annonce pas de tests réussis
pour les projets encore sans tests. Les modules application/animation et
l’adaptateur Capacitor accueilleront leurs premiers tests fonctionnels ensuite.

## Cycle RED → GREEN → REFACTOR

Créer une branche de travail propre une fois l’environnement intégré et vérifier
`git status`. Éviter les changements sans rapport et attendre la fin des corrections
IDE avant un pari : git-gamble peut committer ou révoquer les modifications du
dépôt entier, y compris au-delà du frontend. Aucun pari n’a été exécuté dans le
dépôt Dice Roller pendant l’installation de cet environnement.

1. Écrire un seul test fonctionnel, constater un échec d’assertion attendu avec
   `pnpm test:project ...` et en comprendre la cause. Une erreur de configuration,
   d’import ou de compilation ne valide pas le comportement RED recherché.
2. Enregistrer RED avec git-gamble ; il attend l’échec du test ciblé.
3. Écrire le minimum de code, puis parier GREEN ; il attend le succès.
4. Refactoriser par petits pas en conservant les tests verts.

Exemple de commandes depuis `frontend/`, après écriture d’un scénario réel :

```bash
git gamble --red -m 'RED: scénario ciblé' -- pnpm test:project dice-application
git gamble --green -m 'GREEN: scénario ciblé' -- pnpm test:project dice-application
git gamble --refactor -m 'REFACTOR: scénario ciblé' -- pnpm test:project dice-application
```

Les options `--red`, `--green`, `--refactor` et le séparateur `--` ont été vérifiés
avec la version locale. Par défaut, le passage GREEN regroupe le commit RED
avec son implémentation ; il ne crée donc pas nécessairement un commit supplémentaire. Le fonctionnement RED/GREEN/REFACTOR et l’annulation d’un
pari incorrect sont vérifiés dans un dépôt temporaire séparé, avec Vitest.
Un filtre sans test exécuté est refusé avec un code non nul, même si le runner
considère tous les tests comme simplement ignorés. Un filtre peut être ajouté au test ciblé, mais il faut régulièrement élargir le
périmètre : un microcycle vert ne prouve pas l’absence de régression globale.

## Contrôles avant intégration

```bash
pnpm check
pnpm test:e2e
pnpm verify:packages
```

Ou `pnpm check:full` pour ces trois périmètres successifs. Le contrôle global
vérifie typage des sources/tests, templates Angular, ESLint, SCSS, formatage,
graphe, tests et compilation. Ces contrôles ne sont pas inclus automatiquement
dans RED : une erreur de lint ne doit pas passer pour l’échec fonctionnel attendu.

```bash
pnpm test:coverage
pnpm format
```

La couverture V8 produit texte, HTML, LCOV et JSON summary. Aucun seuil arbitraire
n’est fixé : les premiers rapports portent sur l’infrastructure et les squelettes,
pas sur une fonctionnalité métier achevée. Les rapports restent hors Git.
Les corrections automatiques de formatage sont réservées au local ; la CI vérifie
le format sans le modifier.

## Architecture et IDE

Le plugin ESLint local contrôle les dépendances directes, le cœur sans framework,
les points d’entrée publics, les imports relatifs entre packages et les entrées
`/testing`. Des fixtures positives/négatives couvrent aussi imports de types,
réexports et couples d’applications/adaptateurs. Dependency Cruiser vérifie en
complément le graphe résolu, les cycles et imports introuvables.

Les packages internes sont aussi déclarés en devDependencies à la racine pour la
résolution des fichiers virtuels du runner Angular/Vitest. Le plugin ESLint vérifie
les manifestes des consommateurs pour que cette facilité ne masque pas une
dépendance interne non déclarée.

Les contrôles portent sur le périmètre actuel ; les véritables entrées secondaires
`/testing`, les fakes partagés, Harnesses et adaptateurs seront introduits avec
leurs fonctionnalités et leurs tests. Les imports de production ne peuvent pas
utiliser `/testing` par défaut. Les providers concrets restent assemblés dans les
hôtes, conformément à la matrice des dépendances.

Ouvrir `frontend/` dans VS Code : les recommandations d’extensions et réglages
utilisent le TypeScript local, Prettier, ESLint et Stylelint. La configuration
renforce notamment `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` et
les vérifications de templates Angular.

## CI et suites ultérieures

Les workflows `ci.yml` et `frontend.yml` préparent une CI frontend réutilisable,
avec statut global, installation figée, contrôles, couverture, packaging et E2E.
Elle doit être validée sur GitHub après publication de la branche. La protection
de main n’est pas modifiée : attendre un premier statut CI opérationnel avant
de le rendre obligatoire. Aucun scénario natif Android n’est validé par Playwright.

La conformité OpenAPI, les tests backend/intégration système, les tests SSR/Zone.js
ciblés, les Harnesses et les tests natifs avancés arriveront avec les fonctions qui
les nécessitent. Ils ne sont pas présentés comme opérationnels dans ce socle.

## Validation locale du socle

Les 20 tests techniques, le parcours Chromium, les neuf compilations et la
consommation externe des sept archives ont réussi. Le typage, le lint, le
formatage, les frontières et la génération des rapports V8 sont validés.
Ces rapports portent sur les squelettes actuels et ne mesurent pas encore une
couverture fonctionnelle. Les projets sans scénario et les filtres sans test
exécuté sont refusés par la commande ciblée.
