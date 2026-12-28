# Dice Roller — Workspace frontend

Frontend V1 : lanceur réutilisable, rendu statique et compositions Web/Android.
Le workspace Angular CLI est aussi un monorepo pnpm : chaque bibliothèque et
application sous `projects/` a son manifeste et ses dépendances explicites.

## Démarrage avec Docker Compose

Voir les [commandes de démarrage](../README.md#démarrage-web-avec-docker-compose)
pour lancer le backend seul avec Angular local et rechargement à chaud, ou
le backend et le frontend conteneurisés avec le profil `full`.

## Versions

Node 26.15.1 LTS, pnpm 12.30.1, Angular/compiler-cli 22.3.4,
Angular CLI/build 22.3.2, TypeScript 6.0.3, RxJS 7.8.2, tslib 2.9.1,
Prettier 3.8.1 et Capacitor core/CLI/Android 9.2.0.
Les dépendances directes sont fixées et `pnpm-lock.yaml` est versionné.
Le prototype Android reste indépendant avec ses propres versions.

```bash
nvm install
nvm use
npm install --global pnpm@12.30.1
pnpm install --frozen-lockfile
```

Les liens pnpm vers les bibliothèques visent leurs artefacts `dist/`. Après un
checkout neuf, ces liens peuvent ne pas encore avoir de cible : lancer le build
avant de démarrer un hôte ou de travailler sur ses imports. L’ordre de compilation
est déterminé par les dépendances `workspace:*`, sans alias vers les sources.

## Projets

Bibliothèques TypeScript pures compilées par `tsc` :

- `@thomas-schaller/dice-contracts` : modèles immuables, validation et ports ; aucun autre package interne.
- `@thomas-schaller/dice-application` : orchestration et état par instance ; dépend de dice-contracts.
- `@thomas-schaller/dice-animation` : présentation sans animation pour la V1 ; dépend seulement de dice-contracts, sans Angular.

Bibliothèques Angular compilées en APF partiel :

- `@thomas-schaller/dice-angular` : tokens, providers et façade Signals.
- `@thomas-schaller/dice-ui` : formulaire groupe unique, SVG, traductions et événements.
- `@thomas-schaller/dice-adapter-http` : transport HttpClient validé et annulable.
- `@thomas-schaller/dice-adapter-capacitor` : transport du plugin natif, avec peer Capacitor.

Applications privées : `@thomas-schaller/dice-app` et
`@thomas-schaller/dice-android`. La première choisit HTTP, la seconde le moteur
Java embarqué via Capacitor. Le projet natif Android et son plugin sont présents ;
`webDir: dist/browser` désigne les ressources Angular à embarquer.

Angular 22 utilise le builder officiel `@angular/build:library`. L’essai initial
avec ng-packagr a révélé que son package 22.3.0 et son ancien builder sont
maintenant dépréciés. Le builder officiel a été retenu après compilation et essai
hors workspace ; il produit le même format de distribution APF. Voir le
[détail du packaging](../documentation/frontend/packaging.md).

## Compilation et démarrage

```bash
pnpm build
pnpm start
```

`pnpm build` compile les neuf projets, dans l’ordre des dépendances et avec un
seul build à la fois. `pnpm start` démarre dice-app. Pour l’autre hôte :

```bash
pnpm start:android
```

Cela démarre son frontend dans le navigateur, sans prétendre tester Capacitor
natif. Les valeurs par défaut des générateurs préparent standalone, zoneless et
SCSS/CSR. Le root `angular.json` déclare les quatre bibliothèques Angular et les
deux hôtes ; les trois packages TypeScript purs sont gérés par leurs scripts pnpm.

Compiler une bibliothèque et ses dépendances :

```bash
pnpm --filter @thomas-schaller/dice-ui... build
```

`pnpm build:libs` compile les sept bibliothèques. `pnpm clean` supprime uniquement
les dossiers générés `projects/*/dist/`. Après modification d’une bibliothèque,
la reconstruire avant de recompter sur un hôte ; l’orchestration watch globale
n’est pas encore mise en place.

## Vérification du packaging

```bash
pnpm verify:packages
```

Ce contrôle nettoie les sorties, recompile les neuf projets, construit les sept
archives avec `pnpm pack`, puis crée un consommateur Angular hors workspace.
Un chemin de travail externe peut être fourni comme argument ; sans argument,
le répertoire temporaire système est utilisé. Les fichiers de diagnostic restent
sur place, dans un sous-dossier unique indiqué en fin d’exécution.

Le contrôle vérifie les entrées JS et `.d.ts`, l’absence de sources TypeScript
publiées et de références `workspace:` résiduelles, la résolution locale vers les
artefacts, les imports ESM, le refus des imports profonds et la compilation AOT du
consommateur. Les dépendances internes de ce dernier proviennent exclusivement
des `.tgz`, sans alias vers le workspace ni téléchargement de packages internes.
Ce contrôle ne publie aucun package ; la publication est effectuée séparément.

Le scénario a été validé sous Linux avec Node 26.15.1. Il utilise aussi l’utilitaire
`tar`. Le contrôle du packaging ne remplace ni les tests fonctionnels, ni
un essai réel d’intégration dans Carnet d’aventure/Gestion-personnage.

## Avertissements de l’outillage

Avec les versions retenues, pnpm signale `dts-resolver@3.0.0` déprécié et deux
peers de `@napi-rs/wasm-runtime@1.2.7` : `@emnapi/core` et `@emnapi/runtime`
sont résolus en 2.0.0-alpha.6 alors que la plage demandée ne les accepte pas.
Ils appartiennent à l’outillage transitif Angular ; les builds et le consommateur
externe ont réussi dans l’environnement Linux testé. Ces avertissements restent
à suivre lors d’une mise à jour des outils ; aucune surcharge de version n’est
ajoutée pour les masquer.

Les règles `allowBuilds` générées par Angular CLI restent explicites dans
`pnpm-workspace.yaml` et sont reproduites dans le consommateur de test. Elles ne
autorisent aucun script natif de dépendance supplémentaire.

## Suite

L’intégration dans Carnet d’aventure et Gestion-personnage, l’évolution des codes
d’erreur Java/OpenAPI C04, la validation sur API 35 et
la distribution signée restent des étapes distinctes. Les animations 2D et 3D
restent ultérieures. Voir la feuille de route et le guide d’intégration V1.

## Environnement de développement TCRDD

Le [guide TCRDD](../documentation/frontend/tcrdd.md) décrit la préparation,
les tests ciblés/watch, les cycles git-gamble et les contrôles avant intégration.
Les scénarios couvrent le socle technique et les fonctionnalités V1.

```bash
pnpm prepare:dev
pnpm test:project dice-application
pnpm watch:project dice-application
pnpm check
```

Un projet ciblé sans scénario échoue tant que son premier test n’est pas écrit.
La suite globale ne compte que les projets ayant réellement des tests.
Les commandes E2E et couverture sont détaillées dans le guide. La CI frontend a réussi sur GitHub au commit 8b0097c. La protection de main est validée (ruleset actif, PR et CI status obligatoires,
branche à jour). La CI backend/natif et le parcours REST réel distant restent à finaliser.

### Édition dans VS Code

Les réglages `.vscode` existent à la racine du dépôt et dans `frontend/`, pour
prendre en charge les deux dossiers d’ouverture. Ils sélectionnent le TypeScript
local et activent les diagnostics. Chaque projet possède un `tsconfig.json`
référençant ses configurations de production et de test ; le service de langage
peut ainsi appliquer les bonnes options aux fichiers ouverts.

Après modification de ces réglages, exécuter `Developer: Reload Window`, puis,
dans un fichier TypeScript, `TypeScript: Select TypeScript Version` et choisir
la version du workspace. `TypeScript: Go to Project Configuration` permet de
vérifier le rattachement au bon projet. Un test Vitest vert ne remplace pas la
compilation TypeScript de production.

## Frontend V1

Le lanceur réutilisable, ses contrats, le service avec état, les adaptateurs HTTP
et Capacitor et les deux hôtes sont implémentés. Le rendu initial est HTML/SVG,
avec français/anglais et thèmes clair/sombre. Voir le [guide d’intégration V1](../documentation/frontend/integration-v1.md)
pour la composition, les événements, les limites, le démarrage et les vérifications.
Les contrôles se lancent en série sur la machine de développement ; Angular,
Vitest, Playwright et Gradle sont limités à un worker.

## Revue technique

Voir [la revue V1 du 22 décembre 2026](../documentation/revue-technique-v1.md) pour les risques et le plan de stabilisation.

## Publication GitHub Packages

Le workflow `publish-packages.yml` publie depuis main les sept bibliothèques
dans l’ordre de leurs dépendances, après les contrôles frontend complets.
La version de chaque archive est définie dans `release.json` et dans le
manifeste source correspondant. Pour déclencher une nouvelle publication,
modifier les versions concernées puis fusionner la mise à jour de release.json.
Une exécution manuelle depuis main est également possible. Les applications
privées Web et Android ne sont pas publiées sur le registre npm.

Pour chaque archive, la version, les exports, les dépendances internes et
l’intégrité SHA-512 sont contrôlés. Une version différente déjà publiée n’est
jamais écrasée. Les packages sont liés au dépôt dice-roller ; leur visibilité
et les autorisations de lecture sont administrées dans GitHub Packages.

Pour consommer ces packages dans un autre dépôt : configurer le registre
`@thomas-schaller:registry=https://npm.pkg.github.com` et fournir un jeton
autorisé à lire les packages, sans le versionner. En CI, autoriser le dépôt
consommateur dans les paramètres d’accès Actions de chaque package si nécessaire.

### Identité visuelle

Le SVG maître partagé est `branding/dice-roller.svg`. Voir l'[ADR 0013](../documentation/adr/0013-identite-visuelle-dice-roller.md) pour les déclinaisons Android, les favicons et leur génération reproductible.

Pour changer le logo, modifier le SVG maître puis pousser sur une branche de
travail : le workflow GitHub Actions `Branding assets` régénère et versionne
automatiquement les ressources dérivées, puis relance la CI. Aucun Python
local n'est nécessaire. Récupérer le commit généré avant de poursuivre les
modifications locales (`git pull --ff-only`). Après intégration du workflow
dans main, une exécution manuelle est aussi disponible dans Actions.
