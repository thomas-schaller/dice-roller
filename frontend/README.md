# Dice Roller — Workspace frontend

Socle W01/W02 et squelettes W03, sans fonctionnalité de lancer implémentée.
Le workspace Angular CLI est aussi un monorepo pnpm : chaque bibliothèque et
application sous `projects/` a son manifeste et ses dépendances explicites.
Les répertoires préparatoires `.gitkeep` existants sont conservés.

## Versions

Node 26.15.1 LTS, pnpm 12.30.1, Angular/compiler-cli 22.3.4,
Angular CLI/build 22.3.2, TypeScript 6.0.3, RxJS 7.8.2, tslib 2.9.1,
Prettier 3.8.1 et Capacitor core/CLI 9.2.0 pour les squelettes concernés.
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

- `@thomas-schaller/dice-contracts` : futurs modèles et ports ; aucun autre package interne.
- `@thomas-schaller/dice-application` : future orchestration ; dépend de dice-contracts.
- `@thomas-schaller/dice-animation` : futures stratégies de présentation ; dépend seulement de dice-contracts, sans Angular.

Bibliothèques Angular compilées en APF partiel :

- `@thomas-schaller/dice-angular` : future intégration Angular.
- `@thomas-schaller/dice-ui` : composant technique minimal de projection, sans formulaire ni lancer.
- `@thomas-schaller/dice-adapter-http` : future intégration HTTP.
- `@thomas-schaller/dice-adapter-capacitor` : futur pont natif, avec peer Capacitor.

Applications privées : `@thomas-schaller/dice-app` et
`@thomas-schaller/dice-android`. Elles affichent seulement le titre via dice-ui.
Le squelette Android inclut `capacitor.config.ts` avec `webDir: dist/browser` ;
aucun projet natif ni plugin métier final n’est encore généré dans cet hôte.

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
Aucun package n’est publié : seule la registry cible GitHub Packages est déclarée.

Le scénario a été validé sous Linux avec Node 26.15.1. Il utilise aussi l’utilitaire
`tar`. Le contrôle du packaging ne remplace ni les tests fonctionnels futurs, ni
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

W04 renforce le typage ; W05/W06 installent qualité et frontières ; W07/W08 les
environnements de tests ; W09 le workflow TCRDD ; W10/W11 la CI et la protection
de main ; W12 la validation globale. Aucun script de tests fonctionnels n’est
annoncé avant leur configuration. Les providers d’animation Angular seront
assemblés dans les hôtes ; dice-animation reste indépendant du framework.

## Environnement de développement TCRDD

Le [guide TCRDD](../documentation/frontend/tcrdd.md) décrit la préparation,
les tests ciblés/watch, les cycles git-gamble et les contrôles avant intégration.
Les scénarios actuels sont techniques ; les fonctionnalités restent à écrire.

```bash
pnpm prepare:dev
pnpm test:project dice-application
pnpm watch:project dice-application
pnpm check
```

Un projet ciblé sans scénario échoue tant que son premier test n’est pas écrit.
La suite globale ne compte que les projets ayant réellement des tests.
Les commandes E2E et couverture sont détaillées dans le guide. La CI frontend
est préparée, mais son exécution distante et la protection de main restent à
valider lors de l’intégration.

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
