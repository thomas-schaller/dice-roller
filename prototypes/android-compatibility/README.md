# Dice Roller Compatibility

Prototype autonome de validation de la chaîne Android, sans Angular ni backend.

## Environnement

- Node.js : 24.22.2 (`.nvmrc`)
- pnpm : 12.30.1
- TypeScript : 7.1.2
- Vite : 8.4.5
- Capacitor : 9.2.0
- Java : 21
- Gradle Wrapper : 9.8.2
- Android Gradle Plugin : 9.4.1
- SDK de compilation et cible : 37
- Android minimum : Android 15 (API 35, `minSdkVersion = 35`)

Application : `fr.schaller.diceroller.compatibility`.

## Frontend

Depuis ce répertoire :

```bash
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

La page doit afficher « Plateforme : web » dans le navigateur.

```bash
pnpm build
```

Cette commande vérifie les types TypeScript et produit les ressources dans `dist/`.

## Android

Le projet natif est déjà généré dans `android/`. Après chaque modification du frontend :

```bash
pnpm android:build
```

Ce script compile le frontend puis synchronise Capacitor. Pour produire l'APK :

```bash
export JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64
export ANDROID_HOME=/home/thomas/Android/Sdk
cd android
./gradlew assembleDebug --console=plain
```

Adapter les chemins du JDK et du SDK sur une autre machine. La première compilation télécharge Gradle et ses dépendances.

APK attendu : `android/app/build/outputs/apk/debug/app-debug.apk`.

## Vérification sur téléphone

Depuis le répertoire du prototype, avec le débogage USB autorisé sur le téléphone :

```bash
"$ANDROID_HOME/platform-tools/adb" devices
"$ANDROID_HOME/platform-tools/adb" install -r android/app/build/outputs/apk/debug/app-debug.apk
```

Ouvrir « Dice Roller Compatibility ». Vérifier l'affichage « Plateforme : android », puis fermer et rouvrir l'application en mode avion.

Le prototype ne configure aucun serveur distant pour ses ressources web.

## Lancers natifs : expressions de dés

Le plugin Capacitor `DiceRoller.roll({ groups })` appelle `DiceExpressionService`
avec le générateur du JDK `Random`. Les modules `dice-domain` et `dice-application`
sont réutilisés tels quels, sans calcul de lancer en TypeScript ni appel REST.

Chaque groupe contient `faces`, `quantity` et `modifier`. Les types disponibles sont
D4, D6, D8, D10, D12, D20 et D100. Le domaine limite les expressions à 20 groupes
et les quantités à 100 dés par groupe. Le modificateur est un entier signé sur
32 bits ; absent ou nul dans le contrat natif, il vaut zéro. Les champs numériques
ne sont pas convertis silencieusement depuis des chaînes ou des fractions.

Le résultat suit le contrat fonctionnel existant :
`{ groups: [{ faces, values, modifier, total }], total }`.
Chaque total de groupe est la somme des dés plus son modificateur ; le total global
est la somme des totaux de groupes. Java calcule ces totaux avec des `long`.
Le TypeScript vérifie la cohérence de la réponse avant son affichage.

L’interface permet d’ajouter/supprimer des groupes et affiche chaque tirage,
les totaux de groupes et le total global. Dans le navigateur, les contrôles sont
désactivés : aucun moteur de substitution n’est configuré.

### Préparer les modules partagés

Depuis la racine du dépôt :

```bash
cd backend
mvn -B -pl dice-application -am install
```

Cette commande teste et installe les modules partagés et leur POM parent dans Maven
Local. Gradle consomme `io.github.thomas-schaller:dice-application:0.1.0-SNAPSHOT`
et sa dépendance transitive `dice-domain`. Relancer après modification du moteur.
Le JDK 25 du backend peut servir pour cette étape ; les modules partagés restent
compilés avec `--release 17`. La compilation Android utilise Java 21.

### Limite de compatibilité

Le moteur utilise directement `java.util.random.RandomGenerator`, ajouté dans Android
API 35 : <https://developer.android.com/reference/java/util/random/RandomGenerator>.
Le `minSdkVersion` est fixé à 35 : Android empêche l’installation de l’APK sur
les API inférieures à 35, plutôt que d’installer une application dont le moteur
serait inutilisable. La protection du plugin reste présente par précaution.

Décision du 21 décembre 2026 : Android 15 minimum pour poursuivre le frontend sans
modifier le domaine Java. La compatibilité avec les versions plus anciennes est
reportée à une évolution distincte. Aucun support de ces versions ni mécanisme de
desugaring pour `RandomGenerator` n’est annoncé.

La validation sur appareil a été réalisée en API 36 ; l’exécution sur API 35 reste
à vérifier sur un appareil ou un émulateur dédié. Le minimum déclaré ne constitue
pas une validation exhaustive de toutes les versions et de tous les constructeurs.

### Résultats de validation du prototype

- Compilation TypeScript/Vite, synchronisation Capacitor et compilation de l’APK debug réussies.
- 142 tests Maven des modules partagés réussis avant leur intégration.
- Deux tests instrumentés réussis sur le téléphone API 36 : identité de l’application et scénario du pont natif/formulaire.
- Le scénario couvre 12 expressions valides, 17 requêtes rejetées, les sept types,
  les modificateurs, les bornes, les totaux longs et l’interface multigroupe.
- Le développeur a confirmé les lancers sur téléphone, dont le premier D6 après
  fermeture/réouverture en mode avion.

Ce prototype sans Angular valide la chaîne native. Son formulaire multigroupe est
un outil de test : il n’élargit pas le périmètre de l’interface frontend V1 limitée
à un groupe par l’ADR 0008. Le frontend réutilisable reste à réaliser.
L’APK debug ne constitue pas un APK de distribution signé avec une clé de release.

### Tests sur téléphone

Depuis `android/`, avec Java 21, le SDK et un téléphone API 35 ou supérieur :

```bash
./gradlew :app:connectedDebugAndroidTest --console=plain
```

Le test instrumenté couvre les sept types, une expression mixte, les modificateurs
absents/nuls, leurs bornes int32, 20 groupes de 100 dés, la conservation de totaux
supérieurs à int32, ainsi que 17 requêtes invalides. Il effectue 12 expressions
natives valides puis teste l’ajout/suppression de groupes, la soumission et le rendu
du formulaire. Ces tests vérifient les invariants et le pont natif, pas la qualité
statistique du générateur.

Sur le téléphone d’essai, Gradle demande l’octroi automatique des permissions lors
de l’installation des tests, ce qui est refusé (`INSTALL_GRANT_RUNTIME_PERMISSIONS`).
La tâche peut malgré cela afficher `BUILD SUCCESSFUL` : vérifier les résultats des
tests, pas seulement le code de sortie. Installer et lancer sans cet octroi, depuis
le répertoire du prototype :

```bash
pnpm android:build
cd android
./gradlew :app:assembleDebug :app:assembleDebugAndroidTest --console=plain
cd ..
"$ANDROID_HOME/platform-tools/adb" install -r android/app/build/outputs/apk/debug/app-debug.apk
"$ANDROID_HOME/platform-tools/adb" install -r -t android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
"$ANDROID_HOME/platform-tools/adb" shell am instrument -w -r -e class com.getcapacitor.myapp.ExampleInstrumentedTest fr.schaller.diceroller.compatibility.test/androidx.test.runner.AndroidJUnitRunner
```

Accepter les confirmations d’installation sur le téléphone. Un refus
`INSTALL_FAILED_USER_RESTRICTED` empêche les tests. Aucun octroi automatique des
permissions n’est nécessaire au prototype. Vérifier également plusieurs lancers
après fermeture et réouverture de l’application en mode avion.

### Contrôle Android lint

Depuis `android/`, avec Java 21 et le SDK :

```bash
./gradlew :app:lintDebug --console=plain
```

Avec AGP 9.4.1, l’export SARIF plante dans `SarifReporter.computeContext` lors du
traitement d’un emplacement du script Capacitor généré (`Index 24 out of bounds
for length 19`). Seul cet export est désactivé dans `app/build.gradle` ; l’analyse
lint et les rapports HTML, XML et texte restent actifs. Aucun diagnostic n’est
supprimé et aucune baseline n’est ajoutée. Les rapports restent dans
`android/app/build/reports/`, exclus de Git.
