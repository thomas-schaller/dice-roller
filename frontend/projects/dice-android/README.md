# dice-android

Squelette Angular standalone, zoneless et CSR de W03.

Depuis le workspace : `pnpm --filter @thomas-schaller/dice-android... build`, puis
`pnpm --filter @thomas-schaller/dice-android start`.

Le composant de composition affiche uniquement le titre de l’application via
`DiceUi`. Aucun lancer, adaptateur opérationnel ou animation n’est implémenté.
La configuration Capacitor vise dist/browser. Le projet natif Android, le plugin métier et le packaging APK seront intégrés ultérieurement ; le prototype Android existant reste indépendant.
