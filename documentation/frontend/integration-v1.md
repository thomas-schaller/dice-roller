# Intégrer le frontend V1

Le moteur Java reste la seule source des tirages. Le frontend valide les demandes
et la cohérence des réponses sans remplacer les résultats calculés. Le composant
dispose de trois modes, dont un mode avancé (1 à 20 groupes).
Le rendu est statique HTML/SVG, sans Three.js ni ressources distantes.

## Démarrage avec Docker Compose

Voir les [commandes de démarrage](../../README.md#démarrage-web-avec-docker-compose)
pour lancer le backend seul avec Angular local et rechargement à chaud, ou
le backend et le frontend conteneurisés avec le profil `full`.

## Démarrage local Web

Depuis `frontend/` :

```bash
nvm use
pnpm prepare:dev
pnpm start
```

Le proxy de développement transmet `/api/**` vers `http://127.0.0.1:8080`.
Démarrer le backend séparément selon son README. Pour un autre port local,
`DICE_BACKEND_URL=http://127.0.0.1:18080 pnpm start` configure le proxy. Une application Web a besoin du
serveur Java ; seul l’hôte Android utilise le moteur embarqué hors connexion.
En production, servir les fichiers statiques de `projects/dice-app/dist/browser`
et router `/api/v1` vers le backend de même origine, ou fournir une URL HTTP(S)
explicite dans la composition de l’hôte.

## Composition Angular

```ts
import { provideHttpClient } from "@angular/common/http";
import {
  DICE_ANIMATION,
  provideDiceRoller,
} from "@thomas-schaller/dice-angular";
import { NoOpDiceAnimationAdapter } from "@thomas-schaller/dice-animation";
import { provideHttpDiceRoller } from "@thomas-schaller/dice-adapter-http";

const providers = [
  provideHttpClient(),
  provideDiceRoller({ engineTimeoutMs: 6000, animationTimeoutMs: 6000 }),
  provideHttpDiceRoller("/api/v1", 5000),
  { provide: DICE_ANIMATION, useFactory: () => new NoOpDiceAnimationAdapter() },
];
```

Importer `DiceRoller` depuis `@thomas-schaller/dice-ui` dans le composant hôte.
Chaque `<dice-roller>` crée son propre service et sa façade Signals ; le moteur
sans état et la configuration peuvent être partagés. Ne pas fournir le service
applicatif avec état dans l’injecteur racine.

```html
<dice-roller
  [request]="request"
  [editable]="false"
  [autoRoll]="true"
  language="fr"
  (rolled)="onRolled($event)"
  (rollFailed)="onRollFailed($event)"
  (cancelled)="onCancelled()"
  (configurationFailed)="onConfigurationFailed($event)"
/>
```

`request` vaut 1D6 sans modificateur par défaut ; `editable=true` et
`autoRoll=false`. Les entrées `editable=true` et `autoRoll=true` ensemble sont
refusées. Le mode par défaut reste `modifier` (un groupe), comme auparavant.
Une demande multigroupe impose `mode="advanced"`. Le mode `simple` impose
un groupe sans modificateur. L’automatisme lance
une seule fois à chaque activation false → true, ou lors de la première création
avec autoRoll=true. Changer la langue ne relance pas les dés.

Le type public `DiceRollerMode` accepte `simple`, `modifier` et `advanced`.
Par défaut, le sélecteur est masqué : l’hôte fixe le mode via l’entrée `mode`.
Web et Android activent explicitement `[showModeSelector]="true"`. Le mode
simple masque le modificateur et envoie zéro ; le mode avancé autorise jusqu’à
20 groupes avec un modificateur signé par groupe. Le changement de mode
n'effectue aucun lancer et préserve les groupes et valeurs temporairement masqués.
Le bouton Réinitialiser est supprimé. La méthode publique `reset()` reste
disponible pour les intégrations existantes.

`rolled` transporte une copie profondément figée du résultat après présentation
normale ou de secours. Il ne contient que le dernier lancer, même lorsque
l’affichage cumule plusieurs lancers. `rollFailed` transporte une `DiceError` avec code stable,
paramètres structurés et cause technique facultative. Les messages techniques
ne sont pas affichés directement. `configurationFailed` est distinct des erreurs
de lancer. `cancelled` concerne uniquement l’abandon avant acceptation du résultat.
La destruction externe annule l’attente et nettoie sans nouvel événement.

## Cycle de vie et invariants

Les phases publiques sont IDLE, ROLLING, ANIMATING, COMPLETED, FAILED et CANCELLED.
`DiceRollerService.subscribe` retourne une fonction de désabonnement ; `state`
donne l’instantané courant. Les notifications ne rejouent pas l’état initial.
L’observateur ne doit pas effectuer de travail bloquant et ses exceptions ne
peuvent pas interrompre le lancer. La façade Angular adapte l’état en signal.

Aucun lancer concurrent dans une instance, aucun retry automatique. Le dernier
résultat reste affiché pendant un nouveau lancer ou après son échec, et est
remplacé seulement après validation d’un nouveau résultat. Dans les trois modes
éditables, la case **Conserver** (décochée par défaut) ajoute les groupes et totaux
des nouveaux lancers acceptés au résultat affiché. Décocher la case n’efface rien
immédiatement : le prochain lancer valide remplace le cumul. Un refus ou une
annulation avant acceptation ne le modifie pas. Les demandes verrouillées
n’offrent pas cette option. Le cumul est local à l’instance de `dice-ui` ; il
n’est ni transmis au moteur ni émis par `rolled`. Les seuils restent du ressort
de l’hôte ou du joueur. La méthode `reset()` restaure l’expression initiale,
efface le résultat et décoche la case. Pendant l’attente moteur, annuler
abandonne l’attente ; le calcul distant peut continuer. Après acceptation, passer
la présentation termine normalement avec le même résultat. Une erreur ou un délai
graphique conserve le résultat et renseigne `state.warning`.

Délais par défaut : HTTP 5 s, protection applicative Web 6 s, natif 3 s,
protection applicative Android 4 s, présentation 6 s. Ils sont configurables et
doivent être positifs et finis. Les réponses et rejets tardifs sont consommés
sans modifier un état terminal ni provoquer un nouveau lancer.

Les réponses sont traitées comme inconnues par les adaptateurs, validées puis
copiées. L’application contrôle ordre et nombre de groupes, types de dés,
modificateurs, cardinalité et bornes des valeurs, totaux de groupes et global.
Un total négatif ou nul cohérent est accepté. Les fabriques de modèles assurent
l’immuabilité ; elles ne remplacent pas les validateurs de frontière.

Le backend REST actuel retourne encore certains ProblemDetail sans `code` :
l’adaptateur utilise alors le statut HTTP, jamais `detail`, et conserve la cause.
L’évolution Java/OpenAPI C04 reste une tâche backend distincte ; le frontend
reconnaît également les codes structurés lorsqu’ils sont présents.

## Thèmes, langue et accessibilité

`language` accepte `fr` ou `en`. Toutes les traductions et ressources graphiques
sont embarquées. Les contrôles natifs sont étiquetés, utilisables au clavier,
avec focus visible ; statut et erreurs sont annoncés. Le rendu statique ne crée
aucun mouvement et les hôtes respectent `prefers-reduced-motion`.

Le composant hérite des variables CSS de son hôte : `--dice-primary`,
`--dice-surface`, `--dice-text`, `--dice-secondary-text`, `--dice-border`,
`--dice-field-surface`, `--dice-result-surface`, `--dice-button`,
`--dice-button-text`, `--dice-error`, `--dice-selection`, `--dice-die-surface`,
`--dice-die-text`, `--dice-font` et `--dice-radius`. Les valeurs par défaut
constituent le thème clair ; les applications fournissent un thème sombre.
Le nombre d’un D4 se lit au centre. Le D100 utilise dizaines et unités ;
0 s’affiche 00 et 0 ; 99 s’affiche 90 et 9. Le D10 accepte 0 à 9 et le D100 0 à 99. Le total et toutes les valeurs restent textuellement lisibles.

## Android hors connexion

`dice-android` sélectionne exclusivement `provideCapacitorDiceRoller` ; aucun
repli HTTP. Le plugin `DiceRoller` appelle les modules Maven Java partagés,
comme le prototype, sans copier leur logique. Minimum Android 15 (API 35).

Après publication locale des modules selon le README du prototype :

```bash
# Depuis frontend/
pnpm --filter @thomas-schaller/dice-android android:debug
```

Le projet Gradle est sous `projects/dice-android/android`. Son APK debug est
produit sous `app/build/outputs/apk/debug/`. Sur un appareil API 35 ou supérieur,
`android:test` lance les tests instrumentés du moteur partagé. Vérifier également
un lancer après fermeture/réouverture en mode avion. L’application finale est
maintenant validée sur API 36, y compris après redémarrage sans réseau. Un essai
sur API 35 reste à réaliser.
La signature et publication release nécessitent une configuration dédiée ;
aucune clé n’est conservée dans le dépôt.

## Validation et mémoire

```bash
pnpm check
pnpm test:coverage
pnpm test:e2e
pnpm verify:packages
```

Exécuter ces commandes en série. Les scripts Angular utilisent un seul worker,
Vitest désactive le parallélisme des fichiers et Playwright utilise un worker.
Gradle utilise également un worker, sans daemon permanent. Ces valeurs conviennent
à la machine de développement de 8 Go ; éviter de lancer simultanément les suites,
un émulateur Android et plusieurs IDE. `NG_BUILD_MAX_WORKERS` permet un réglage
explicite sur une machine plus puissante.

Les tests HTTP et Playwright simulant le serveur sont reproductibles sans moteur
aléatoire. Une validation avec le vrai backend et sur Android complète ces suites.
Les sept bibliothèques restent consommables via archives npm en dehors du workspace.

## Vérification avec le vrai backend

Le parcours Playwright supplémentaire est activé explicitement quand le serveur
est démarré :

```bash
DICE_BACKEND_TEST=1 DICE_BACKEND_URL=http://127.0.0.1:8080 pnpm exec playwright test e2e/backend.spec.ts
```

Il passe par l’interface et le proxy et vérifie les sept types, les quantités,
les valeurs et totaux réels. Sans cette variable, la CI ordinaire le marque
explicitement ignoré et exécute les trois parcours déterministes simulant le réseau.
Le contrôle local a aussi été exécuté avec le JAR Java réel sur le port 18080.

## Choix du formulaire (T10)

Le formulaire utilise Signal Forms (`@angular/forms/signals`), dont les API `form`
et `FormField` sont stables depuis Angular 22.0 dans la version 22.3.4 retenue.
Le modèle signal constitue la source de vérité ; le schéma fournit validation et
attributs natifs min/max. Le sélecteur S12 regroupe sept boutons radio natifs.
Chaque option associe un libellé de D4 à D100 à un `DiceFace` décoratif sans valeur. Le D100 sans valeur affiche un seul dé marqué 100 ; le résultat conserve les deux D10. Quantité et modificateur sont sur une ligne avec boutons +/− et sélection du champ numérique à la prise de focus.
La touche Tab place le focus sur le choix actif et les flèches changent le type
sans lancer les dés. Le groupe est désactivé pendant le lancer, l’animation et
en lecture seule. La réinitialisation restaure le type de la requête initiale.
Le formulaire convertit la valeur choisie en `DiceType` lors du lancement. Les tests vérifient les champs vides,
les entiers, les limites, la réinitialisation et le fonctionnement zoneless.
Le repli Typed Reactive Forms n’est donc pas nécessaire pour cette V1.
Référence : [API Angular form](https://angular.dev/api/forms/signals/form).

## Résultat de validation locale — 22 décembre 2026

Les 111 tests unitaires et composants passent sur les neuf projets ; les quatre parcours
Playwright passent, dont celui utilisant le JAR Java réel pour les sept types.
Les neuf builds Angular/TypeScript et les sept archives consommées dans une
application Angular indépendante sont validés. Les rapports V8 sont produits
par runner ; les suites Angular mesurent leurs propres sources et ne constituent
pas un pourcentage global agrégé du monorepo.

L’APK debug final est construit, Android Lint réussit et les deux tests instrumentés
passent sur un téléphone Android 16 (API 36). Le lint de l’application conserve des avertissements de gabarit
(icônes, ressources, métadonnées) et de versions d’outils ; Gradle signale également
des dépréciations à traiter avant une mise à jour majeure. La validation sur appareil
et en mode avion décrite ci-dessous est réussie. La publication CI distante,
les intégrations dans les autres hôtes, un essai API 35 et la distribution signée
restent à valider séparément.

## Bibliothèques locales et cache de développement

Les sept packages internes sont exclus de la précompilation Vite dans les cibles
serve des deux hôtes. Ils sont intégrés au bundle applicatif à partir des sorties
reconstruites, afin de ne pas réutiliser une ancienne version depuis le cache
node_modules malgré une version de package inchangée. Après une modification,
reconstruire la bibliothèque concernée avant de tester son consommateur.
Le parcours navigateur vérifie également un texte de l’interface actuelle pour
détecter une ancienne précompilation locale.

## Validation sur téléphone — 22 décembre 2026

L’application finale et son APK de tests ont été installés sur Android 16 (API 36).
Les deux tests instrumentés ont réussi : les sept types de dés avec quantité et
modificateur, puis le rejet d’une quantité invalide.

Après activation du mode avion et désactivation du Wi-Fi (états Android vérifiés :
`airplane_mode_on=1`, `wifi_on=0`), l’application a été arrêtée complètement puis
redémarrée. Son interface réelle a lancé D4, D6, D8, D10, D12, D20 et D100 via
Capacitor, avec trois dés et un modificateur de −2. Les cardinalités, bornes et
totaux ont été vérifiés à partir des valeurs affichées. Aucune requête distante
n’a été observée pendant les lancers. La réinitialisation en 1D6 sans modificateur
et un nouveau lancer ont également réussi. Ces contrôles utilisent le moteur Java
embarqué, sans serveur Spring Boot ni faux moteur.

Le contrôle d’interface utilise uniquement le WebView de l’application debug.
Les ressources, SVG et traductions sont chargés après le démarrage sans réseau.
Le résultat valide API 36 ; il ne constitue pas un essai d’exécution sur API 35.

### Connexion USB observée pendant cet essai

Avec Platform Tools 37.0.3 sous Linux 7.0.0-48, le backend ADB par défaut a signalé
des erreurs d’écriture USB (`Resource temporarily unavailable`) lors des transferts.
La session ayant permis l’installation et les contrôles utilise le backend LIBUSB :

```bash
adb kill-server
ADB_LIBUSB=1 adb start-server
adb devices -l
```

Il s’agit d’un réglage local du serveur de débogage, pas d’une modification de
l’application. Les autorisations de transfert et d’installation restent à confirmer
sur le téléphone ; l’installation avait d’abord été refusée avec
`INSTALL_FAILED_USER_RESTRICTED`, puis a réussi après confirmation.

## Intégration SVG S11

Le composant public `DiceFace` (ADR 0012) assure désormais le rendu de chaque
résultat dans `DiceRoller`. Le lanceur transmet le type, la valeur et la langue ;
le D6 utilise le mode points par défaut et le D100 affiche deux D10 avec un seul
nom accessible. Les variables de thème historiques du lanceur sont utilisées
comme valeurs de repli des couleurs du rendu SVG.

Le 26 décembre 2026, le développeur confirme le succès de `pnpm check`,
Playwright, du rendu D4 aux seuils 94/95 px, des contrôles visuels Web,
des 17 contrôles manuels Android hors connexion et des tests instrumentés.
Le packaging et le rendu SSR de DiceFace sont également validés localement.
La CI distante et la fusion restent à confirmer.
