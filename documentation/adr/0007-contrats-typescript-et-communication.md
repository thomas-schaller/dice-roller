# ADR 0007 — Contrats TypeScript et communication

- Statut : accepté
- Date : 2026-12-20
- Références : ADR 0001, 0004, 0005 et 0006.

## Contexte

Le moteur Java partagé reste l'autorité métier. Le frontend réutilisable doit fonctionner avec REST et Capacitor hors connexion, sans dépendance Angular ou RxJS dans son cœur. Les décisions suivantes décrivent la cible, pas une implémentation existante.

## Décisions

### C01 — Promise et notifications indépendantes (solution C)

Les ports de lancer et d'animation retournent respectivement Promise<RollResult> et Promise<void>. L'application orchestre avec async/await et expose des notifications d'état TypeScript avec désabonnement ; dice-angular les adapte aux Signals. RxJS reste interne à HTTP (firstValueFrom sur la réponse utile). Capacitor utilise ses Promises natives. Alternatives écartées : Promise seule sans stratégie d'observation, Observable dans tous les ports (dépendance et risque de souscriptions multiples).

### C02 — Contrats immuables (solution D)

DiceType est une union littérale 4 | 6 | 8 | 10 | 12 | 20 | 100. RollRequest contient des groupes (faces, quantity, modifier explicite) ; RollResult contient des groupes (faces, values, modifier, total) et le total global. Interfaces et tableaux readonly, factories pures avec copies défensives des structures imbriquées et Object.freeze aux frontières. Préserver l'ordre des groupes et valeurs. Les nombres Java restent exactement représentables dans les limites actuelles. Les DTO REST et natifs restent distincts. Alternatives : objets mutables, readonly seul (protection statique), classes immuables plus lourdes. Les factories ne remplacent pas la validation.

### C03 — Validation multiniveau (solution D)

UI : validation ergonomique. Contrats : constantes et contrôles structurels natifs TypeScript, sans bibliothèque supplémentaire en production. Application : préconditions, cohérence requête/réponse et intégrité arithmétique. Adaptateurs : traiter les données externes comme unknown, valider puis mapper. Java valide systématiquement et calcule les résultats. Contraintes : 1 à 20 groupes, 1 à 100 dés par groupe, types standard, modificateur entier signé 32 bits ; valeurs entières selon DICE_BOUNDS (table immuable exportée) : D10 de 0 à 9, D100 de 0 à 99, autres dés de 1 à faces. Vérifier nombre et ordre des groupes, types, modificateurs, cardinalité des valeurs, totaux de groupe et global ; accepter les totaux négatifs ou nuls. Refuser les incohérences sans corriger ni recalculer un résultat faisant autorité. Tests de conformité Java/TypeScript/OpenAPI. Alternatives : Java seul, duplication complète du domaine, validation ergonomique seule.

### C04 — Erreurs normalisées de bout en bout (solution D)

Codes métier stables et paramètres structurés dans Java, sans dépendance au transport. Évolution TCRDD dédiée : exceptions métier, mapping REST vers ProblemDetail enrichi (code et parameters en plus des champs existants), contrat natif équivalent, OpenAPI et tests. Ne jamais analyser detail pour identifier une erreur. Les adaptateurs normalisent les erreurs métier, réseau, serveur, timeout, natif, contrat et inconnues, y compris les réponses de proxy non conformes ; conserver la cause technique pour diagnostic sans exposer systématiquement son texte. Dice-ui traduit les codes en français/anglais et via le contrat hôte. Une erreur d'animation est non bloquante après acceptation du résultat. Exemples de codes à finaliser : UNSUPPORTED_DICE_TYPE, INVALID_QUANTITY, INVALID_GROUP_COUNT, INVALID_REQUEST, INVALID_RESPONSE, NETWORK_ERROR, SERVER_ERROR, TIMEOUT, CANCELLED, ANIMATION_ERROR, UNKNOWN_ERROR. Alternatives : propagation technique, Error générique, normalisation frontend seule. Le backend actuel n'implémente pas encore ces codes.

### C05 — Configuration HTTP injectée (solution D)

URL de base obligatoire, fournie explicitement par l'hôte via provideHttpDiceRoller et configuration injectée. Inclure la version dans la base ; ajouter /rolls dans l'adaptateur. Accepter HTTP(S) absolu ou chemin relatif à la racine, normaliser les barres finales, refuser les bases vides ou invalides, fragments, query et identifiants intégrés. Pas de valeur implicite. Configuration à la compilation ou à l'exécution sous responsabilité de l'hôte ; aucun chargeur externe imposé en V1. Le cœur et Capacitor ignorent l'URL. Alternatives : URL en dur, import d'environment hôte, injection seule sans expliciter la configuration externe.

### C06 — Proxy Angular de développement (solution B)

Proxy versionné par application hôte, URL relatives, préfixes distincts pour les API et réécriture si nécessaire. Pas de CORS dédié au seul développement local. Exemple indicatif : /dice-api/api/v1/rolls vers /api/v1/rolls sur le backend. Vérifier la syntaxe avec Angular CLI retenu. Alternatives : CORS direct, reverse proxy externe dès le développement.

### C07 — Reverse proxy privilégié et CORS optionnel (solution D)

Production : HTTPS, fichiers Angular statiques, routage de même origine vers les services, backend Dice Roller mutualisable. CORS désactivé par défaut ; activation explicite uniquement si nécessaire, origines autorisées précises, méthodes et en-têtes minimaux, credentials désactivés par défaut. CORS n'est pas une authentification. Isolation réseau et sécurité du déploiement à définir. Technologie du reverse proxy reportée ; aucune gateway, Docker ou Kubernetes imposés. Alternatives : CORS direct, reverse proxy exclusivement, API Gateway dès V1.

### C08 — Timeouts techniques et protection applicative (solution D)

| Phase | Technique | Protection applicative |
| --- | --- | --- |
| HTTP | 5 s | 6 s |
| Capacitor | 3 s | 4 s |
| Animation | 5 s | 6 s |

Valeurs initiales configurables, à mesurer ; protection supérieure au timeout technique. Valider les durées positives finies et nettoyer timers et écouteurs. Timeout moteur : FAILED, aucun nouveau résultat accepté ; timeout animation : résultat conservé, présentation de secours, COMPLETED. Ignorer les réponses tardives. Les délais ne garantissent pas l'arrêt du calcul distant ni un délai temps réel si la boucle JS est bloquée. Tests avec timers simulés et Promises contrôlables. Alternatives : aucun timeout, timeout global, protection uniquement dans les adaptateurs.

### C09 — Aucun retry automatique en V1 (solution E)

POST de lancer non idempotent : une invocation du moteur par opération applicative, aucun retry automatique HTTP, Capacitor ou animation. Nouveau lancer uniquement sur action explicite ; avertir qu'un résultat non reçu a pu être calculé. Contrôler les intercepteurs hôtes et reverse proxies pour éviter les rejeux. En cas d'échec graphique, présentation de secours avec le même résultat. Idempotence envisageable ultérieurement (clé, stockage, concurrence, durée de conservation), sans implémentation anticipée ni persistance V1. Alternatives : retry systématique, conditionnel, clé d'idempotence immédiate.

### C10 — Annulation coopérative et protection applicative (solution D)

Ports acceptant AbortSignal ; AbortController et identifiant interne d'opération par instance et par phase. L'identifiant n'est pas une clé d'idempotence ni un identifiant REST. Invalider les opérations expirées ou annulées et ignorer leurs résolutions/rejets tardifs ; une seule transition terminale. HTTP : désabonnement et nettoyage ; le serveur peut terminer le calcul. Capacitor : annulation logique V1, sans interruption native imposée. Three.js : arrêt de l'animation concernée, nettoyage des timers, écouteurs et ressources temporaires ; destruction définitive des ressources GPU au démontage. Aucun endpoint Java d'annulation V1. Un signal déjà annulé ne démarre pas l'opération.

Avant acceptation d'un résultat valide, l'utilisateur peut abandonner l'attente (CANCELLED) ; après acceptation, seule la présentation peut être passée, sans perdre le résultat. Distinguer annulation volontaire, timeout moteur, timeout graphique et passage volontaire. Le passage volontaire termine normalement, sans erreur ; un incident graphique conserve le résultat. rolled une seule fois après présentation normale ou de secours ; cancelled pour annulation fonctionnelle ; destruction externe : nettoyage et aucun nouvel événement, modalités de livraison à l'hôte à préciser dans ADR 0008. Contrôleurs indépendants entre instances. Alternatives : aucune annulation, annulation logique seule, AbortSignal seul.

## Conséquences et vérifications

- Contrats et signatures exactes, mécanisme de notification, états détaillés et paramètres d'erreur à finaliser pendant le développement.
- Tests Vitest des copies, validations, erreurs, délais, annulations, courses entre événements et indépendance des instances ; tests HTTP du désabonnement et de l'absence de retry ; tests natifs et graphiques ciblés ; conformité OpenAPI et tests d'intégration selon ADR 0006.
- L'évolution Java C04 est à réaliser en TCRDD avant finalisation des adaptateurs ; aucun changement de code ni de contrat OpenAPI effectif dans cet ADR.
- Le choix du reverse proxy, les préfixes et ports réels, la compatibilité Android et les mesures de performance restent ouverts.
