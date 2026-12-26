# Backend Maven

## Démarrage avec Docker Compose

Voir les [commandes de démarrage](../README.md#démarrage-web-avec-docker-compose)
pour lancer le backend seul avec Angular local et rechargement à chaud, ou
le backend et le frontend conteneurisés avec le profil `full`.

## Réacteur

Le POM parent `dice-parent` (0.1.0-SNAPSHOT) cible Java 25 par défaut et UTF-8 ; dice-domain et dice-application surchargent la cible à Java 17. Il déclare les modules suivants :

| Module | Responsabilité | État |
| --- | --- | --- |
| dice-domain | Modèle métier et lancer | Implémenté |
| dice-application | Commandes, port entrant et orchestration du lancer | Implémenté |
| dice-adapter-rest | API REST | Implémenté, 75 tests validés |
| dice-adapter-persistence | Historique éventuel | Squelette, hors V1 |
| dice-bootstrap | Assemblage Spring Boot et JAR exécutable | Implémenté, 20 tests validés |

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

Le générateur de production est fourni directement par l'assemblage serveur (java.util.Random, thread-safe) et sera fourni par l'assemblage Android, sans module adaptateur aléatoire dédié. Aucun framework n'est requis dans la couche application.

## Adaptateur REST V1

Le build complet utilise un JDK 25. Les modules partagés utilisent --release 17. Le BOM Spring Boot 4.2.0 est importé dans le dependencyManagement parent ; il gère également les versions cohérentes de JUnit et Mockito. Le module REST déclare spring-boot-starter-webmvc et spring-boot-starter-webmvc-test (test). Le contrôleur expose POST /api/v1/rolls. Les DTO REST sont distincts des commandes applicatives ; le mapper convertit les faces en DiceType et les résultats en DTO. Un modificateur absent ou nul est normalisé à zéro. RestExceptionHandler traduit les IllegalArgumentException et HttpMessageNotReadableException en HTTP 400 application/problem+json. Les erreurs inattendues ne sont pas globalement converties en 400. Le serveur exécutable est fourni par dice-bootstrap.

```bash
mvn -version
mvn -f backend/pom.xml -pl dice-adapter-rest -am test
```

Les 75 tests REST ont été confirmés verts par le développeur : 17 DTO, 12 mapper, 7 contrôleur unitaires, 7 contrôleur HTTP, 15 cas d'erreur et 17 cas nominaux d'intégration. Les tests MockMvc standalone ne démarrent pas le contexte Spring Boot ; les tests d'intégration utilisent le service et le domaine réels avec RandomGenerator mocké. Les rapports sont dans dice-adapter-rest/target/surefire-reports. L'injection réelle et le démarrage du serveur sont validés dans dice-bootstrap.

## Bootstrap Spring Boot V1

La racine de composition est DiceRollerApplication. Elle utilise @SpringBootConfiguration, @EnableAutoConfiguration et @Import de DiceConfiguration, DiceExpressionController et RestExceptionHandler, sans component scanning applicatif (ADR 0003). DiceConfiguration fournit trois beans singleton : RandomGenerator (java.util.Random), DiceExpressionUseCase (DiceExpressionService) et DiceExpressionRestMapper. Spring résout les dépendances par constructeur. L'auto-configuration fournit notamment Spring MVC, Jackson et Tomcat.

Le fichier src/main/resources/application.yml définit spring.application.name=dice-roller et server.port=8080.

### Tests

| Suite | Nombre | Périmètre |
| --- | ---: | --- |
| DiceConfigurationTest | 4 | Fabriques de beans et injection du générateur |
| DiceRollerApplicationTest | 6 | Contexte Web MOCK et présence des beans |
| DiceRollerApplicationMainTest | 1 | Démarrage via main avec contexte MOCK |
| DiceRollerApplicationHttpTest | 9 | Serveur réel RANDOM_PORT, client HTTP JDK, générateur réel |
| Total | 20 | |

Les tests HTTP vérifient les invariants des résultats, les totaux, la structure JSON et les statuts 200, 400, 405 et 415. Aucun mock dans cette suite. Les 20 tests bootstrap et la suite Maven complète ont été confirmés verts par le développeur. Rapports : dice-bootstrap/target/surefire-reports.

```bash
mvn -f backend/pom.xml -pl dice-bootstrap -am test
mvn -f backend/pom.xml clean verify
```

### Packaging et exécution

Le spring-boot-maven-plugin du bootstrap associe repackage au cycle de packaging et déclare explicitement la classe principale. Le JAR autonome contient les dépendances du serveur ; les autres modules conservent leurs JAR ordinaires.

```bash
java -jar backend/dice-bootstrap/target/dice-bootstrap-0.1.0-SNAPSHOT.jar
```

Le JAR Maven initial est conservé sous le suffixe .jar.original. Le développeur a confirmé la validation du packaging et du démarrage. Aucun APK n'est encore produit. La persistance, l'authentification et la configuration CORS ne sont pas implémentées.

## Distribution et réutilisation Android (cible)

Voir [ADR 0010](../documentation/adr/0010-android-et-distribution.md). Les JAR ordinaires dice-domain et dice-application seront publiés dans GitHub Packages Maven et consommés par Gradle ; Maven Local pour le développement. Le prototype Android vérifie les API Java réelles et le desugaring avant de fixer minSdk. Le JAR serveur autonome sera distribué via GitHub Releases et une image Docker versionnée via GHCR. Publication et signature restent à mettre en place ; aucun serveur local Android.
