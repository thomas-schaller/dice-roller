# Backend Maven

## Réacteur

Le POM parent `dice-parent` (0.1.0-SNAPSHOT) cible Java 25 par défaut et UTF-8 ; dice-domain et dice-application surchargent la cible à Java 17. Il déclare les modules suivants :

| Module | Responsabilité | État |
| --- | --- | --- |
| dice-domain | Modèle métier et lancer | Implémenté |
| dice-application | Commandes, port entrant et orchestration du lancer | Implémenté |
| dice-adapter-rest | API REST | Implémenté, 75 tests validés |
| dice-adapter-persistence | Historique éventuel | Squelette, hors V1 |
| dice-bootstrap | Assemblage Spring Boot | Squelette |

Le domaine utilise uniquement le JDK en production. JUnit Jupiter et Mockito (versions gérées par le BOM Spring Boot 4.2.0) sont déclarés avec la portée test. Surefire 3.5.4 exécute les tests ; le compilateur Maven est en version 3.14.1.

## Commandes depuis la racine

```bash
mvn -f backend/pom.xml validate
mvn -f backend/pom.xml -pl dice-domain test
mvn -f backend/pom.xml -pl dice-application -am test
mvn -f backend/pom.xml -pl dice-domain -am clean verify
mvn -f backend/pom.xml clean verify
mvn -f backend/pom.xml -pl dice-domain -am install
```

Respectivement : validation du réacteur, tests du domaine, tests de l'application et du domaine, vérification du domaine et de ses dépendances du réacteur, vérification complète, installation locale des artefacts. `-pl` sélectionne un module ; `-am` ajoute ses dépendances du réacteur. Les rapports Surefire se trouvent dans `dice-domain/target/surefire-reports` et `dice-application/target/surefire-reports` sous backend.

Les tests du domaine sont déterministes : le RandomGenerator est injecté et mocké lorsque nécessaire. Un test de collaboration du domaine peut être exécuté par Surefire s'il suit la convention *Test. Les tests de caractérisation déjà GREEN ne nécessitent pas de fabriquer artificiellement une phase RED.

La compatibilité de RandomGenerator et des autres API Java 17 avec Android reste à vérifier avant de fixer la version Android minimale. Les versions des modules internes et des bibliothèques de test sont centralisées dans dependencyManagement du POM parent. Les modules déclarent uniquement les dépendances nécessaires, sans version. Les versions des plugins Compiler et Surefire sont centralisées dans pluginManagement et les plugins sont déclarés dans le build parent. Dice-domain et dice-application déclarent JUnit et Mockito avec la portée test.

## Couche application V1

Le module dépend uniquement de dice-domain et du JDK en production. Le port entrant DiceExpressionUseCase expose roll(DiceExpressionCommand) et retourne DiceExpressionResult. DiceExpressionService reçoit un RandomGenerator par constructeur et construit tous les groupes avant de lancer l'expression.

Les tests applicatifs comprennent 19 méthodes, soit 22 exécutions attendues avec les quatre valeurs du test paramétré. Ils couvrent les commandes, l'immutabilité, les lancers simples et multiples, les modificateurs, la propagation des erreurs et l'absence de tirage sur une commande invalide. Seul le générateur est mocké dans les tests de lancer ; les objets métier sont réels. La suite Maven a été confirmée verte par le développeur avant cette mise à jour documentaire.

Le générateur de production sera fourni directement par l'assemblage serveur ou Android, sans module adaptateur aléatoire dédié. Le choix de son implémentation, notamment sa sûreté en concurrence côté REST, reste à définir. Aucun framework n'est requis dans la couche application.

## Adaptateur REST V1

Le build complet utilise un JDK 25. Les modules partagés utilisent --release 17. Le BOM Spring Boot 4.2.0 est importé dans le dependencyManagement parent ; il gère également les versions cohérentes de JUnit et Mockito. Le module REST déclare spring-boot-starter-webmvc et spring-boot-starter-webmvc-test (test). Le contrôleur expose POST /api/v1/rolls. Les DTO REST sont distincts des commandes applicatives ; le mapper convertit les faces en DiceType et les résultats en DTO. Un modificateur absent ou nul est normalisé à zéro. RestExceptionHandler traduit les IllegalArgumentException et HttpMessageNotReadableException en HTTP 400 application/problem+json. Les erreurs inattendues ne sont pas globalement converties en 400. Aucun serveur exécutable ni configuration Spring Boot n'est encore créé.

```bash
mvn -version
mvn -f backend/pom.xml -pl dice-adapter-rest -am test
```

Les 75 tests REST ont été confirmés verts par le développeur : 17 DTO, 12 mapper, 7 contrôleur unitaires, 7 contrôleur HTTP, 15 cas d'erreur et 17 cas nominaux d'intégration. Les tests MockMvc standalone ne démarrent pas le contexte Spring Boot ; les tests d'intégration utilisent le service et le domaine réels avec RandomGenerator mocké. Les rapports sont dans dice-adapter-rest/target/surefire-reports. L'injection réelle et le démarrage du serveur seront validés dans dice-bootstrap.
