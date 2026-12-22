# dice-android

Hôte Angular/Capacitor indépendant, CSR statique, moteur Java embarqué hors connexion.
Même composant réutilisable que dice-app ; sélection exclusive de l’adaptateur natif.
Le projet Gradle reprend le pont validé par le prototype et consomme les modules
Java dans Maven Local. Minimum Android 15 (API 35), compile/target API 37.

Depuis `frontend/`, après installation locale des modules Java :

```bash
nvm use
pnpm build:libs
pnpm --filter @thomas-schaller/dice-android android:debug
```

Le résultat est `android/app/build/outputs/apk/debug/app-debug.apk` dans ce projet.
`android:sync` actualise les ressources embarquées. `android:test` exécute les tests
instrumentés sur un appareil connecté API 35 ou supérieur. Il faut également
valider manuellement un lancer après réouverture en mode avion.

Les ressources Gradle, assets synchronisés, APK et configurations locales sont
ignorés par Git. Aucun keystore n’est inclus ; signature release et publication
restent distinctes de ce build debug. Ne pas remplacer le moteur par un serveur
local ni par une implémentation TypeScript.

Voir le [guide d’intégration](../../../documentation/frontend/integration-v1.md).
