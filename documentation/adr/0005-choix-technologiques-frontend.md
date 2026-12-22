# ADR 0005 — Choix technologiques frontend

- Statut : accepté
- Date : 2026-12-20

## Contexte

L'architecture hexagonale frontend est définie dans l'[ADR 0004](0004-architecture-hexagonale-frontend.md). Les bibliothèques doivent être réutilisables dans Carnet d'aventure et Gestion-personnage, ainsi que dans dice-app (banc d'essai) et dice-android (hors connexion). Le développement suit TDD/TCRDD. Le présent ADR fixe les politiques technologiques, pas les versions exactes ni les configurations déjà opérationnelles.

## Décisions

### T01 — Angular

Dernière version stable compatible à l'initialisation, plutôt qu'une version LTS imposée ou une préversion. Aligner Core, CLI et les packages Angular ; vérifier la compatibilité des dépendances et des hôtes. Versionner le lockfile, tester les mises à jour et limiter les peerDependencies aux plages supportées.

### T02 — Node.js

Dernière version LTS compatible avec Angular, plutôt qu'une majeure fixée indépendamment de la matrice de compatibilité. Utiliser NVM, versionner .nvmrc et engines.node, aligner la CI sur la version retenue. Node.js est un outil de développement et de compilation, non un serveur de production requis.

### T03 — TypeScript

Dernière version stable supportée par Angular. Configuration commune strict renforcée : strict, noImplicitReturns, noImplicitOverride, noUncheckedIndexedAccess, exactOptionalPropertyTypes, noFallthroughCasesInSwitch, noPropertyAccessFromIndexSignature, forceConsistentCasingInFileNames ; strictTemplates, strictInjectionParameters et strictInputAccessModifiers côté Angular. Vérifier les options avec la version retenue. Préférer readonly, unknown aux any non justifiés, et éviter les assertions de types ou de non-nullité injustifiées. Le typage statique ne remplace pas la validation à l'exécution. Alternative écartée : configuration minimale permissive.

### T04 — pnpm

Retenir pnpm plutôt que npm ou Yarn pour son stockage mutualisé et sa résolution stricte des dépendances. Version exacte dans packageManager, pnpm-lock.yaml versionné, installation CI avec pnpm install --frozen-lockfile. Ne pas mélanger les gestionnaires. Dépendances et peerDependencies explicites. W03 retient un monorepo pnpm en complément du workspace Angular CLI : un manifeste par bibliothèque et application, dépendances internes explicites via `workspace:*` et version commune. Voir la précision W03 de l’ADR 0004 et la stratégie de packaging.

### T05 — HTML natif et Angular CDK

Conformément à l'ADR 0004, utiliser HTML natif et CDK selon les besoins, sans Angular Material dans dice-ui. Contrat public de variables CSS avec valeurs par défaut ; l'hôte assure la correspondance avec son thème. Accessibilité, clavier et contrôles personnalisés à tester. Le rendu Three.js a une configuration distincte. Material, PrimeNG et Tailwind ne sont pas imposés : préserver l'indépendance graphique des hôtes.

### T06 — Standalone

Conformément à l'ADR 0004, composants, directives et pipes standalone ; bootstrap standalone et providers explicites. Aucun NgModule propre au projet ; les modules tiers restent importables si nécessaire. Alternative NgModules écartée pour réduire les déclarations et faciliter les tests et la réutilisation.

### T07 — Signals et RxJS

Approche hybride plutôt que l'usage exclusif de l'un des deux. Signals et computed pour l'état graphique et les valeurs dérivées ; dice-angular adapte les notifications applicatives vers Angular. RxJS pour HttpClient et les flux asynchrones qui le justifient. Capacitor et Three.js utilisent leurs mécanismes adaptés. dice-contracts et dice-application restent indépendants d'Angular. Le choix Promise/Observable des ports est réservé à C01.

### T08 — Zoneless

dice-app et dice-android fonctionnent en mode zoneless. Les bibliothèques n'imposent pas le mode de détection des changements et restent compatibles avec les hôtes utilisant Zone.js. Tester en zoneless par défaut, avec des tests ciblés de compatibilité Zone.js sans duplication systématique (ADR 0006). Isoler la boucle de rendu Three.js des notifications Angular ; en mode Zone.js, l'isoler de la zone Angular si nécessaire. Alternative : imposer Zone.js, écartée pour éviter les déclenchements implicites inutiles. Aucun gain chiffré n'est présumé.

### T09 — État local sans store externe

Pas de NgRx Store ni NgRx SignalStore en V1. Signals pour l'UI, service applicatif TypeScript pour le cycle de vie du lancer, scène et formulaire propres à chaque instance. Configuration et adaptateurs sans état partageables selon l'ADR 0004. Éviter les sources de vérité concurrentes. Réévaluer SignalStore uniquement si un besoin de complexité graphique apparaît.

### T10 — Formulaires

Signal Forms si l'API est officiellement stable et suffisamment mature dans la version Angular retenue ; sinon Typed Reactive Forms (FormArray pour les groupes dynamiques). Vérifier validation, ajout/suppression, typage, testabilité et zoneless avant le choix définitif. Template-driven Forms écarté pour la structure dynamique et les tests isolés. Les objets de formulaire restent dans dice-ui ; mapping vers les contrats purs et validation métier faisant autorité côté Java.

### T11 — SCSS et contrat CSS

SCSS pour l'implémentation interne, modules Sass et mixins uniquement si mutualisation justifiée. Variables CSS natives pour le contrat public dynamique : couleurs, typographie, espacements et thèmes. Les hôtes ne recompilent pas les bibliothèques pour changer de thème. CSS seul reste possible techniquement mais SCSS est retenu pour la mutualisation interne. Noms et valeurs exacts du contrat à définir.

### T12 — Qualité et formatage

ESLint, TypeScript ESLint, Angular ESLint, Prettier, Stylelint avec support SCSS, et Dependency Cruiser (A09). Prettier est responsable du formatage ; éviter les conflits avec les linters, notamment via eslint-config-prettier. Prévoir des règles de typage, promesses, imports, exhaustivité, templates et accessibilité ; leur configuration exacte reste à vérifier. Versionner les configurations IDE et recommandations d'extensions, activer formatage Prettier et corrections ESLint/Stylelint à l'enregistrement. Les problèmes non corrigeables restent signalés. Dependency Cruiser est introduit progressivement lorsque plusieurs bibliothèques sont implémentées ; pas d'exécution systématique à chaque sauvegarde.

Microcycles TCRDD : tests ciblés et compilation nécessaire, avec git-gamble. Avant intégration et en CI : tests globaux, typage, lint TypeScript/Angular et SCSS, vérification du formatage, architecture et build, sans correction automatique en CI. Les scripts et configurations seront créés lors de l'initialisation. Les alternatives ESLint seul et ESLint + Prettier sont écartées car elles ne couvrent pas spécifiquement le SCSS. Les réglages précis de formatage (dont indentation et longueur de ligne) restent à confirmer.

### T13 — CSR

dice-app et dice-android utilisent CSR ; aucun serveur Node.js requis en production. Capacitor embarque les fichiers statiques. Les bibliothèques restent compatibles SSR lorsque pertinent ; pas d'accès inconditionnel à window, document ou WebGL côté serveur. Initialisation Three.js et appels natifs Capacitor côté client uniquement. Prévoir des tests SSR ciblés. SSR et SSG ne sont pas retenus pour les applications du projet : bénéfice limité pour un lanceur interactif.

### T14 — Contrat public de traduction

Français par défaut et anglais fournis dès la V1. Traductions embarquées, changement dynamique sans rechargement, personnalisation par les hôtes. Contrat public typé de dice-ui couvrant libellés, messages paramétrés, pluriels et accessibilité. Aucune dépendance imposée à Angular localize, Transloco ou ngx-translate ; les hôtes peuvent adapter leur propre mécanisme. Les alternatives textes français en dur, i18n Angular à la compilation et bibliothèque de traduction imposée sont écartées pour préserver la réutilisation dynamique. Les signatures et la stratégie de traduction des erreurs backend restent à définir lors des décisions de communication.

## Conséquences et vérifications restantes

- Workspace Angular CLI multi-projets et composition explicite inchangés ; aucune duplication des règles Java.
- Vérifier les versions exactes et leur compatibilité mutuelle lors de l'initialisation ; vérifier Signal Forms avant de choisir son implémentation.
- Tester l'isolation des instances, les modes Zone.js/zoneless, la compatibilité SSR pertinente, les thèmes, les deux langues et le fonctionnement hors connexion.
- Mettre en place progressivement les configurations de qualité, les scripts et la CI ; appliquer la stratégie validée dans l'[ADR 0006](0006-strategie-tests-frontend.md), notamment les règles architecturales bloquantes et la CI orchestrée.
- Les décisions de communication, d'intégration fonctionnelle, d'animation et de compatibilité Android restent distinctes. Cet ADR ne crée ni workspace, ni dépendances, ni code exécutable.
