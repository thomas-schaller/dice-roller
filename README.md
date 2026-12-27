# Dice Roller

Lanceur de dés réutilisable dans Carnet d’aventure et Gestion-personnage, avec une application Android hors connexion prévue.


## Aperçu de l’application

Captures de l’interface réelle générées par Playwright avec des données fictives et des réponses API déterministes. La vue mobile est une capture Web responsive, pas de l’APK natif.

### Lanceur Web — bureau

![Lanceur Web — bureau](documentation/screenshots/dice-desktop.png)

### Interface Web en résolution mobile, thème sombre

![Interface Web en résolution mobile, thème sombre](documentation/screenshots/dice-mobile.png)

[Regénérer les captures](documentation/screenshots-tools/README.md).

## État du projet

Le module Java 17 `dice-domain` implémente les dés standard, les groupes, les expressions et leurs résultats. Les tests unitaires du domaine ont été validés localement. Le module `dice-application` implémente le port entrant, les commandes immuables et le service de lancer avec injection du générateur aléatoire. Les tests du domaine et de l'application ont été validés localement. L'adaptateur REST implémente POST /api/v1/rolls, les DTO, le mapping et les réponses ProblemDetail. Ses 75 tests ont été confirmés verts localement. Le bootstrap Spring Boot est implémenté et ses 20 tests sont validés localement. Le backend REST V1 est exécutable sous forme de JAR autonome ; son démarrage et le packaging ont été validés par le développeur. Le frontend Angular V1 est implémenté, avec hôtes Web et Android, transports explicites et rendu SVG statique. Le parcours Web a été validé avec le vrai backend. Le prototype et l’application Android finale sont validés sur téléphone API 36 ; le démarrage en mode avion et les sept types de dés fonctionnent avec le moteur embarqué. Un essai API 35 et la distribution signée restent à réaliser. La persistance est hors V1.

## Priorités frontend

1. Bibliothèques Angular réutilisables et application `dice-app` avec SVG statique implémentées ; intégration dans les hôtes externes et validation Android finale à poursuivre.
2. Intégration dans Carnet d’aventure.
3. Application `dice-android` hors connexion (prototype de compatibilité Java anticipé).
4. Refonte de Carnet d’aventure et Gestion-personnage : déplacer l’interface de création de personnage vers Gestion-personnage, puis y intégrer le lanceur.

Le déploiement Web public de `dice-app` est facultatif. `dice-ui` utilise HTML natif et Angular CDK selon les besoins, avec un contrat de personnalisation par variables CSS, sans dépendance à Angular Material.

## Documentation

- [Composants et dépendances](documentation/architecture/composants.md)
- [Modèle métier et diagramme de classes](documentation/architecture/modele.md)
- [Diagrammes de séquence](documentation/architecture/sequences.md)
- [Compilation et tests Maven](backend/README.md)
- [Prototype Android : installation, compilation et tests](prototypes/android-compatibility/README.md)
- [ADR 0001 — Résultat avant animation](documentation/adr/0001-resultat-avant-animation.md)
- [ADR 0002 — Injection directe du générateur JDK](documentation/adr/0002-injection-generateur-jdk.md)
- [ADR 0003 — Assemblage explicite Spring Boot](documentation/adr/0003-assemblage-explicite-spring-boot.md)
- [ADR 0004 — Architecture hexagonale frontend](documentation/adr/0004-architecture-hexagonale-frontend.md)
- [ADR 0005 — Choix technologiques frontend](documentation/adr/0005-choix-technologiques-frontend.md)
- [ADR 0006 — Stratégie de tests frontend](documentation/adr/0006-strategie-tests-frontend.md)
- [ADR 0007 — Contrats TypeScript et communication](documentation/adr/0007-contrats-typescript-et-communication.md)
- [ADR 0008 — Fonctionnalités et intégration](documentation/adr/0008-fonctionnalites-et-integration.md)
- [ADR 0009 — Représentation graphique et animation progressive](documentation/adr/0009-representation-graphique-et-animation-progressive.md)
- [ADR 0010 — Android et distribution](documentation/adr/0010-android-et-distribution.md)
- [Feuille de route](documentation/feuille-de-route.md)
- [Contrat OpenAPI REST](documentation/openapi/dice-roller.yaml)

L'interface V1 est limitée à un groupe, sans réduire le support multigroupe du moteur. L'intégration utilise request, editable et autoRoll ; les deux derniers ne peuvent être simultanément vrais. Voir ADR 0008.

La première représentation est statique en HTML/SVG, sans Three.js. L'animation 2D puis 3D sont des évolutions ultérieures ; le port d'animation reste disponible avec un adaptateur sans animation. Voir ADR 0009.

La distribution cible est documentée dans l'ADR 0010 : modules Maven et npm via GitHub Packages, JAR et APK signé via Releases, image Docker via GHCR. Le prototype Android a validé le moteur partagé avant le développement frontend complet. Android 15 (API 35) est le minimum retenu pour la suite ; les versions plus anciennes sont hors du périmètre actuel. Les animations 2D et 3D sont reportées.

## Prototype Android

Le prototype autonome `prototypes/android-compatibility/` utilise HTML/TypeScript,
Vite et Capacitor. Le plugin natif consomme `dice-application` et `dice-domain`
depuis Maven Local, sans Spring Boot, serveur local ni réécriture du moteur.
Il permet de vérifier tous les types de dés, les groupes et les modificateurs.

**Android 15 minimum (API 35)** est imposé par `minSdkVersion`, en raison de
l’utilisation native de `java.util.random.RandomGenerator`. L’APK ne peut pas
être installé sur une version antérieure. Les essais ont été effectués sur
API 36 ; un essai d’exécution sur API 35 reste à faire. La compatibilité avec les
API antérieures à 35 est reportée et ne bloque pas le développement Angular.

Le prototype debug ne remplace ni l’application finale `dice-android`, ni son APK
de distribution. Son interface multigroupe sert au test et ne modifie pas le
périmètre frontend V1 à un groupe. Voir le [README du prototype](prototypes/android-compatibility/README.md).

## Développement

Prérequis : JDK 25 et Maven. Les modules partagés restent compilés pour Java 17. Depuis la racine :

```bash
mvn -f backend/pom.xml -pl dice-domain test
mvn -f backend/pom.xml -pl dice-application -am test
mvn -f backend/pom.xml -pl dice-adapter-rest -am test
mvn -f backend/pom.xml clean verify
```

Le backend contient le domaine et les modules hexagonaux prévus. Le frontend Angular et le plugin Android Capacitor partageront le même contrat de lancer. L'architecture frontend est validée (ADR 0004) : workspace multi-projets, cœur TypeScript indépendant d'Angular, composition explicite et adaptateurs interchangeables. Les 14 choix technologiques sont validés (ADR 0005) : Angular stable, Node.js LTS compatible, TypeScript strict, pnpm, standalone, Signals/RxJS, zoneless compatible Zone.js, état local, SCSS et contrat CSS, qualité automatisée, CSR et traductions françaises/anglaises. Signal Forms est conditionné à sa maturité, avec Typed Reactive Forms en repli. Le workspace est initialisé dans `frontend/` (W01/W02/W03), avec Angular 22.3.4, CLI 22.3.2, Node 26.15.1 LTS, TypeScript 6.0.3 et pnpm 12.30.1. Les neuf squelettes W03 sont créés dans un monorepo pnpm ; leur packaging et leur consommation hors workspace sont validés. Le typage strict, les contrôles de qualité et d’architecture, Vitest/TestBed, Playwright et les commandes TCRDD sont configurés et validés localement. Les fonctionnalités V1 sont implémentées ; voir le [guide d’intégration](documentation/frontend/integration-v1.md). Voir le [guide TCRDD](documentation/frontend/tcrdd.md). Voir le [README frontend](frontend/README.md).

La stratégie de tests frontend est validée (ADR 0006) : Vitest, TestBed ciblé zoneless, Harnesses et fakes réutilisables, tests HTTP et OpenAPI, Playwright, TCRDD, couverture V8 et contrôles architecturaux bloquants. GitHub Actions et les pull requests obligatoires sont prévus ; les workflows frontend sont préparés ; leur exécution sur GitHub et la protection technique de main restent à valider.

Les dix décisions de communication sont validées (ADR 0007) : Promise, contrats immuables, validation multiniveau, erreurs normalisées, configuration HTTP injectée, proxies, timeouts, absence de retry automatique et annulation coopérative. L'enrichissement des erreurs Java et d'OpenAPI reste à implémenter en TCRDD.

## Démarrage Web avec Docker Compose

Depuis la racine du dépôt, utiliser Docker avec BuildKit et Compose v2 récent
(prise en charge de `--wait`). Les ports 8080 et 4200 doivent être libres.
Les deux modes utilisent le même backend Spring Boot. Choisir un seul mode à la fois.

### Développement avec Angular local

Docker lance uniquement le backend. Pour le frontend, installer Node 26.15.1 et
pnpm 12.30.1 selon le [README frontend](frontend/README.md#versions).

```bash
docker compose up --build --wait
cd frontend
pnpm prepare:dev
pnpm start
```

Ouvrir http://localhost:4200. Angular recharge les modifications de l’application
Web et relaie `/api/**` vers `127.0.0.1:8080`. Après modification des bibliothèques
du workspace, relancer `pnpm build:libs` dans un second terminal depuis `frontend/`.
Pour publier le backend sur un autre port, utiliser par exemple
`BACKEND_PORT=18080 docker compose up --build --wait` à la racine puis
`DICE_BACKEND_URL=http://127.0.0.1:18080 pnpm start` depuis `frontend/`.
Pour passer au mode complet, arrêter Angular avec Ctrl+C et revenir à la racine.

### Mode complet

```bash
docker compose --profile full up --build --wait
```

Ouvrir http://127.0.0.1:4200. Docker compile le JAR avec Maven et Java 25 et
l’application Angular avec Node et pnpm. Seuls le JRE et le JAR côté serveur,
et Nginx et les fichiers statiques côté Web, sont nécessaires à l’exécution.
Nginx démarre après validation du backend et relaie `/api/` vers `backend:8080`.
Relancer la commande après une modification du code.

### Vérification et arrêt

Les ports Docker sont publiés sur la boucle locale uniquement. Le contrôle
Spring Boot Actuator doit renvoyer `{"status":"UP"}`. Le test de lancer ci-dessous
passe par le proxy Web dans les deux modes.

```bash
docker compose --profile full ps
curl -fsS http://127.0.0.1:8080/actuator/health/readiness
curl -fsS http://localhost:4200/api/v1/rolls \
  -H 'Content-Type: application/json' \
  -d '{"groups":[{"faces":6,"quantity":3,"modifier":2}]}'
docker compose --profile full logs --tail=100
```

Pour arrêter les conteneurs dans les deux modes, exécuter depuis la racine
`docker compose --profile full down`. En développement, arrêter aussi Angular
avec Ctrl+C.

## Démarrage rapide du serveur sans Docker

Depuis la racine, avec JDK 25 et Maven :

```bash
mvn -f backend/pom.xml clean verify
java -jar backend/dice-bootstrap/target/dice-bootstrap-0.1.0-SNAPSHOT.jar
```

Dans un autre terminal :

```bash
curl -i -X POST http://localhost:8080/api/v1/rolls \
  -H 'Content-Type: application/json' \
  -d '{"groups":[{"faces":6,"quantity":3,"modifier":2}]}'
```

Le port par défaut est 8080. Il peut être surchargé avec l'argument `--server.port=8081`. Le serveur V1 ne fournit pas d'authentification ni de configuration CORS dédiée ; ne pas l'exposer publiquement sans définir ces exigences.
