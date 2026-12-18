# Dice Roller

Lanceur de dés Web et Android hors connexion, intégrable dans Carnet d’aventure et Gestion-personnage.

## État du projet

Le module Java 17 `dice-domain` implémente les dés standard, les groupes, les expressions et leurs résultats. Les tests unitaires du domaine ont été validés localement. Le module `dice-application` implémente le port entrant, les commandes immuables et le service de lancer avec injection du générateur aléatoire. Les tests du domaine et de l'application ont été validés localement. L'adaptateur REST implémente POST /api/v1/rolls, les DTO, le mapping et les réponses ProblemDetail. Ses 75 tests ont été confirmés verts localement. L'assemblage serveur, le frontend et Android restent à implémenter ; la persistance est hors V1. Aucun serveur ni APK disponible à ce stade.

## Documentation

- [Composants et dépendances](documentation/architecture/composants.md)
- [Modèle métier et diagramme de classes](documentation/architecture/modele.md)
- [Diagrammes de séquence](documentation/architecture/sequences.md)
- [Compilation et tests Maven](backend/README.md)
- [ADR 0001 — Résultat avant animation](documentation/adr/0001-resultat-avant-animation.md)
- [ADR 0002 — Injection directe du générateur JDK](documentation/adr/0002-injection-generateur-jdk.md)
- [Contrat OpenAPI REST](documentation/openapi/dice-roller.yaml)

## Développement

Prérequis : JDK 25 et Maven. Les modules partagés restent compilés pour Java 17. Depuis la racine :

```bash
mvn -f backend/pom.xml -pl dice-domain test
mvn -f backend/pom.xml -pl dice-application -am test
mvn -f backend/pom.xml -pl dice-adapter-rest -am test
mvn -f backend/pom.xml clean verify
```

Le backend contient le domaine et les modules hexagonaux prévus. Le frontend Angular et le plugin Android Capacitor partageront le même contrat de lancer.
