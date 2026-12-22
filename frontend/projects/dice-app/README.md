# dice-app

Application Web de développement et d’intégration du lanceur réutilisable.
Composition explicite HTTP + présentation statique ; aucun faux moteur en production.
Le formulaire, les thèmes et le choix français/anglais utilisent les bibliothèques.

Depuis `frontend/` : `nvm use`, `pnpm prepare:dev`, puis `pnpm start`.
Démarrer le backend sur 8080 ; le proxy relaie `/api/**` vers ce port.
Pour un autre serveur local : `DICE_BACKEND_URL=http://127.0.0.1:18080 pnpm start`.

Voir le [guide d’intégration](../../../documentation/frontend/integration-v1.md).
