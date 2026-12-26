# Packaging des projets frontend — W03

Décision du 22 décembre 2026 : workspace Angular CLI et monorepo pnpm
complémentaires. Chaque bibliothèque et hôte possède son manifeste. Les sept
bibliothèques utilisent le scope `@thomas-schaller` et la version commune 0.1.0.
Les hôtes sont privés. Aucun package n’est publié durant W03.

## Compilateurs

- `dice-contracts`, `dice-application`, `dice-animation` : `tsc` 6.0.3, ESM et `.d.ts`.
- `dice-angular`, `dice-ui`, `dice-adapter-http`, `dice-adapter-capacitor` :
  `@angular/build:library` 22.3.2, APF et compilation Angular partielle.
- `dice-app`, `dice-android` : `@angular/build:application` 22.3.2, standalone,
  zoneless et CSR. Les applications produisent leurs fichiers statiques dans
  `projects/<nom>/dist/browser`.

L’essai avec ng-packagr 22.3.0 a confirmé sa dépréciation et celle du builder
`@angular-devkit/build-angular:ng-packagr`. Le remplacement est le builder officiel
du CLI Angular 22, qui produit également APF. L’indépendance du cœur et les
frontières de packages restent inchangées. Ce choix a été vérifié expérimentalement,
pas seulement déduit d’une compatibilité de versions.

## Sources, artefacts et dépendances

Chaque bibliothèque produit un package autonome dans son propre `dist/`.
`publishConfig.directory` sélectionne ce répertoire lors de `pnpm pack` et
`publishConfig.linkDirectory: true` demande à pnpm de relier les consommateurs
locaux à ce package compilé. Sur un checkout neuf, compiler avant d’utiliser
les imports : les cibles des liens n’existent pas encore.

Le manifeste source des bibliothèques Angular expose le fichier d’entrée
TypeScript au builder. Les consommateurs pnpm voient le manifeste généré dans
`dist/`, avec des `exports` pointant sur le JavaScript FESM et les `.d.ts`.
Les packages purs exposent eux aussi leurs sorties compilées. Aucun alias global
`paths` vers les sources d’une bibliothèque n’est configuré.

Les manifestes source déclarent les dépendances internes avec `workspace:*`.
Le build récursif pnpm suit ce graphe, avec une seule compilation à la fois.
Les dépendances externes Angular/Capacitor des bibliothèques sont des peers ;
les hôtes fournissent leurs versions exactes. Les dépendances internes normales
et tslib sont explicites ; le builder autorise seulement les packages internes
attendus dans `allowedNonPeerDependencies`.

`tools/finalize-package.mjs` écrit les métadonnées des sorties `tsc` et normalise
les métadonnées produites par Angular. Les manifestes distribués ne pointent pas
vers un deuxième `dist/` et ne contiennent pas de scripts de cycle de vie.
`pnpm pack` convertit les références workspace en versions. La registry cible
est GitHub Packages ; authentification et workflows de publication restent à faire.

## Validation expérimentale

Le circuit pilote TypeScript → bibliothèque Angular → application a été compilé,
puis reproduit à partir des archives dans un consommateur séparé. Il a précédé
l’extension aux neuf squelettes.

Le contrôle répétable `pnpm verify:packages` :

1. Supprime les sorties générées et recompile les neuf projets.
2. Vérifie que les imports internes résolvent des fichiers compilés.
3. Produit les sept archives et examine leurs manifestes, exports et fichiers.
4. Refuse les références workspace résiduelles et les sources TS non déclaratives.
5. Installe toutes les archives dans un consommateur hors workspace, sans alias
   ni liens vers les sources et avec une installation figée vérifiée.
6. Charge les sept packages en ESM, vérifie le refus des imports profonds,
   puis compile un hôte Angular consommant le composant minimal de dice-ui.

Le contrôle utilise Node, pnpm et `tar`. Un dossier de travail externe peut être
fourni en argument ; sinon il utilise le répertoire temporaire système. Il crée
un sous-répertoire unique et le conserve pour diagnostic. Aucun fichier de
consommateur ou artefact de build n’est ajouté aux sources versionnées.

Cette validation porte sur le packaging des squelettes. Elle ne prouve pas une
fonctionnalité de lancer, l’intégration réelle dans les hôtes existants, le
fonctionnement natif du nouvel hôte Android ni l’efficacité de règles W06 qui
ne sont pas encore configurées. Le prototype natif existant reste indépendant.

## Avertissements connus

Le graphe transitif de l’outillage Angular signale `dts-resolver@3.0.0` déprécié
et deux peers WebAssembly non satisfaits (`@emnapi/core`/`@emnapi/runtime`
2.0.0-alpha.6 via `@napi-rs/wasm-runtime@1.2.7`). Les compilations et le consommateur
externe réussissent dans l’environnement Linux testé. Ces points sont à suivre
lors des mises à jour ; aucune surcharge de version n’est introduite sans essai.

## Références

- [ADR 0004](../adr/0004-architecture-hexagonale-frontend.md)
- [ADR 0005](../adr/0005-choix-technologiques-frontend.md)
- [Angular Package Format](https://angular.dev/tools/libraries/angular-package-format)
- [Création de bibliothèques Angular](https://angular.dev/tools/libraries/creating-libraries)
- [Protocole workspace pnpm](https://pnpm.io/workspaces)
- [Répertoire de publication et liens pnpm](https://pnpm.io/package_json#publishconfigdirectory)

## Validation SSR de S11 — 26 décembre 2026

`pnpm verify:packages` vérifie également le rendu serveur du package compilé
DiceFace dans le consommateur indépendant, avec `renderApplication` et
`@angular/platform-server`. Le test couvre les sept types, les points du D6,
les deux SVG du D100, une valeur invalide, les libellés FR/EN et le mode
décoratif. Le développeur confirme le succès local. La dépendance serveur
reste limitée au consommateur temporaire ; les deux hôtes restent CSR.
