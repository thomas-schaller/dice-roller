# Dice Roller

Lanceur de dés pour le Web et Android hors connexion. Carnet d’aventure et Gestion-personnage pourront intégrer le sélecteur Angular ou appeler directement le service REST.

**État du projet** — Squelette et contrats de conception. Les modules Maven et les projets Angular sont déclarés. Le moteur, les dépendances des frameworks, les cibles de compilation Angular et le projet Gradle restent à implémenter. Aucun serveur ni APK à lancer à ce stade.

## Lire la conception

1. [Composants et dépendances](documentation/architecture/composants.md) — où brancher HTTP ou Capacitor.
2. [Modèle de classes et règles](documentation/architecture/modele.md) — calcul de chaque face et du total.
3. [Séquences](documentation/architecture/sequences.md) — intégration Angular, Android et gestion des erreurs.
4. [ADR 0001](documentation/adr/0001-resultat-avant-animation.md) — pourquoi le moteur fixe le résultat avant le rendu.
5. [Contrat OpenAPI proposé](documentation/openapi/dice-roller.yaml) — requête et réponse de la première version.

## Parcourir le dépôt

| Répertoire | Contenu prévu |
| --- | --- |
| [backend](backend) | Cœur Java 17, adaptateurs et démarrage Spring Boot |
| [frontend](frontend) | Bibliothèques Angular partagées et application autonome |
| [android](android) | Application et plugin Capacitor en Java |

Avec Maven et un JDK 17, exécuter `mvn -f backend/pom.xml validate` depuis la racine pour vérifier le réacteur. Cette commande ne teste aucune règle métier.

Premier cas à développer en TDD — injecter les valeurs 4, 5 et 7 pour **2d6 + 1d8 + 3**. Vérifier les sous-totaux 9 et 7, le total 19 et la conservation de l’ordre des dés.
