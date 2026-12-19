# ADR 0003 — Assemblage explicite des composants Spring Boot

**Statut** — Accepté, solution C.
**Date** — 2026-12-19.

## Contexte

Le module dice-bootstrap constitue la racine de composition du serveur. Les modules dice-domain et dice-application restent indépendants de Spring et doivent pouvoir être réutilisés côté Android. Les composants REST sont situés dans un package frère de bootstrap ; le component scanning par défaut ne les découvre pas.

## Solutions envisagées

| Solution | Avantages | Limites |
| --- | --- | --- |
| A — @SpringBootApplication avec scanBasePackages | Convention Spring Boot, ajout de composants simple | Enregistrement implicite des composants éligibles dans le périmètre scanné |
| B — @SpringBootApplication avec @Import des composants REST | Sélection explicite des adaptateurs REST, configuration locale découverte automatiquement | Assemblage hybride, scan toujours actif dans bootstrap |
| C — @SpringBootConfiguration, @EnableAutoConfiguration et @Import | Sélection explicite des composants propres à l'application, assemblage lisible et centralisé | Nécessite de déclarer les nouveaux composants ou configurations à importer |

Les trois solutions sont compatibles avec l'architecture hexagonale.

## Décision

Retenir la solution C. Ne pas utiliser @SpringBootApplication ni @ComponentScan pour découvrir les composants propres à l'application. Conserver l'auto-configuration Spring Boot pour l'infrastructure technique.

La classe principale cible est :

```java
@SpringBootConfiguration
@EnableAutoConfiguration
@Import({
    DiceConfiguration.class,
    DiceExpressionController.class,
    RestExceptionHandler.class
})
public class DiceRollerApplication {

    public static void main(String[] args) {
        SpringApplication.run(DiceRollerApplication.class, args);
    }
}
```

DiceConfiguration fournit les beans RandomGenerator (java.util.Random, thread-safe), DiceExpressionUseCase (DiceExpressionService) et DiceExpressionRestMapper. Ce choix concret du générateur complète l'ADR 0002 côté serveur.

Le conteneur Spring résout les dépendances des composants importés. Les modules partagés ne dépendent pas du conteneur.

## Conséquences

- La sélection des composants applicatifs et des adaptateurs actifs est centralisée dans dice-bootstrap.
- Les nouveaux adaptateurs nécessitent une décision explicite d'assemblage ; leurs configurations pourront être importées plutôt que chaque classe individuellement.
- La persistance reste hors V1 et ne doit pas être activée implicitement.
- Android disposera de sa propre racine de composition, sans dépendance au bootstrap Spring Boot. La compatibilité du générateur côté Android reste à vérifier.
- L'auto-configuration Spring Boot demeure active : cette décision ne signifie pas que tous les beans techniques sont déclarés manuellement ni que tout mécanisme de découverte interne à Spring est désactivé.
- Le coût de maintenance des imports augmente avec le nombre de composants ; des configurations par adaptateur pourront limiter ce coût.

## Vérification

Tester le démarrage du contexte avec @SpringBootTest (WebEnvironment.MOCK), la présence des cinq composants attendus (générateur, service, mapper, contrôleur, gestionnaire d'exceptions), puis le fonctionnement de l'API avec un serveur embarqué. Vérifier que les modules domaine et application restent indépendants de Spring.

La décision est acceptée ; l'implémentation de la classe principale et les tests de contexte restent à réaliser en TDD.
