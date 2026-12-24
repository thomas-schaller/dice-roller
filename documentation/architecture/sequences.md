# Séquences de lancer

Les séquences d'intégration Web et Android ci-dessous sont des cibles. Les séquences du domaine et de la couche application décrivent le code implémenté.

## Test depuis une application Angular

L’hôte conserve le contexte du test et la difficulté. Il transmet uniquement les dés et le bonus. request fournit l'expression initiale ; editable autorise la saisie ; autoRoll déclenche une fois à l'activation. editable et autoRoll simultanément vrais sont rejetés avant tout appel moteur.

```mermaid
sequenceDiagram
    participant H as Carnet ou fiche personnage
    participant U as DiceRollerComponent
    participant F as DiceRollerService
    participant A as Adaptateur HTTP
    participant C as Contrôleur REST
    participant M as DiceExpressionUseCase
    participant V as DiceAnimationPort
    H->>U: request = 1d20 + 4, editable=false, autoRoll=false
    U->>U: Valider configuration, clic et verrouillage du bouton
    U->>F: roll(request)
    F->>F: Refuser un lancer concurrent
    F->>A: roll(request, signal)
    A->>C: POST /api/v1/rolls
    C->>M: roll(DiceExpressionCommand)
    M-->>C: Face 16, bonus 4, total 20
    C-->>A: 200 RollResult
    A-->>F: RollResult validé
    F->>F: Contrôler intégrité et accepter le résultat
    F->>V: Présenter le résultat définitif (NoOp en V1)
    V-->>F: Fin
    F-->>U: Résultat et état terminé
    U->>U: Afficher le SVG D20 sur 16 et le total 20
    U-->>H: rolled(result)
    H->>H: Comparer au seuil et écrire le journal
```

```html
<dice-roller [request]="test" [editable]="false" [autoRoll]="false"
  (rolled)="resoudreTest($event)" (cancelled)="fermer()">
</dice-roller>
```

L’annulation avant envoi ferme le sélecteur. Une fois la requête partie, ignorer les doubles clics ; l'attente peut être annulée avant acceptation du résultat. Aucun retry automatique ni clé d'idempotence en V1. L'identifiant interne protège uniquement l'état applicatif.

## Android hors connexion

```mermaid
sequenceDiagram
    participant U as dice-android et dice-ui
    participant F as DiceRollerService
    participant A as Adaptateur Capacitor
    participant P as DicePlugin
    participant S as DiceExpressionService
    participant E as DiceExpression
    participant R as RandomGenerator
    participant V as DiceAnimationPort
    U->>F: roll(2d6)
    F->>A: roll(2d6, signal)
    A->>P: DicePlugin.roll(request)
    P->>S: roll(DiceExpressionCommand)
    S->>E: roll()
    Note over E,R: DiceGroup et Dice effectuent les tirages
    E-->>S: DiceExpressionResult
    S-->>P: Groupes et total
    P-->>A: Résolution de l’appel natif
    A-->>F: RollResult
    F->>V: Présenter le résultat local (NoOp en V1)
    V-->>F: Fin
    F-->>U: Résultat et état terminé
    U->>U: Afficher le résultat local
```

## Échec du tirage ou du rendu

```mermaid
sequenceDiagram
    participant H as Hôte
    participant U as Composant
    participant F as DiceRollerService
    participant P as DiceRollerPort
    participant V as DiceAnimationPort
    U->>F: roll(request)
    F->>P: roll(request, signal)
    alt Erreur de validation ou de transport
        P-->>F: Erreur
        F-->>U: État en échec
        U->>U: Afficher le message et réactiver les actions autorisées
        U-->>H: rollFailed(error)
    else Résultat reçu
        P-->>F: Résultat définitif
        F->>V: animate(result, signal)
        alt Animation terminée
            V-->>F: Fin
        else WebGL indisponible ou interruption
            V-->>F: Échec
            F-->>U: Présentation de secours, même résultat
            U->>U: Présenter les mêmes valeurs en 2D ou en texte
        end
        F-->>U: Résultat conservé et état terminé
        U-->>H: rolled(result) une seule fois
    end
```

Après une coupure réseau, le serveur a pu effectuer le tirage. Ne pas répéter automatiquement le POST. Une nouvelle tentative explicite crée un nouveau lancer.

## Lancer dans le domaine (implémenté)

```mermaid
sequenceDiagram
    participant E as DiceExpression
    participant G as DiceGroup
    participant D as Dice
    participant R as RandomGenerator
    participant GR as DiceGroupResult
    participant ER as DiceExpressionResult
    loop Pour chaque groupe dans l'ordre
        E->>G: roll()
        loop quantity fois
            G->>D: roll()
            D->>R: nextInt(minValue, maxValue + 1)
            R-->>D: valeur
            D-->>G: valeur
        end
        G->>GR: new(results, modifier, type)
        GR-->>G: résultat validé
        G-->>E: DiceGroupResult
    end
    E->>ER: new(liste des résultats)
    ER-->>E: DiceExpressionResult
    Note over ER,GR: total() additionne les totaux des groupes à la demande
```

## Cas d'utilisation applicatif (implémenté)

```mermaid
sequenceDiagram
    participant A as Appelant du port entrant
    participant S as DiceExpressionService
    participant D as Dice
    participant G as DiceGroup
    participant E as DiceExpression
    participant R as RandomGenerator
    Note over S,R: Générateur fourni au constructeur du service
    A->>S: roll(DiceExpressionCommand)
    loop Pour chaque commande de groupe dans l'ordre
        S->>D: new(randomGenerator, type)
        S->>G: new(dice, quantity, modifier)
    end
    S->>E: new(liste des groupes)
    S->>E: roll()
    Note over E,R: Tirages via DiceGroup et Dice (voir séquence domaine)
    E-->>S: DiceExpressionResult
    S-->>A: DiceExpressionResult
```

## Commande invalide (implémenté)

```mermaid
sequenceDiagram
    participant A as Appelant
    participant S as DiceExpressionService
    participant M as Constructeurs du domaine
    participant R as RandomGenerator
    A->>S: roll(commande invalide)
    S->>M: Construire les dés, groupes et expression
    M-->>S: NullPointerException ou IllegalArgumentException
    S-->>A: Propagation de l'exception
    Note over S,R: Aucun appel au générateur
```

Une liste nulle ou contenant un élément nul est rejetée dès la construction de DiceExpressionCommand. Une commande nulle est rejetée dans le service avant tout tirage. L'adaptateur REST traduit les erreurs de requête prises en charge en HTTP 400 ; une NullPointerException interne inattendue n'est pas convertie globalement en 400.

## Lancer HTTP (adaptateur implémenté)

```mermaid
sequenceDiagram
    participant H as Client HTTP
    participant W as Spring MVC et Jackson
    participant C as DiceExpressionController
    participant M as DiceExpressionRestMapper
    participant S as DiceExpressionUseCase
    participant E as RestExceptionHandler
    H->>W: POST /api/v1/rolls
    alt JSON absent ou illisible
        W->>E: HttpMessageNotReadableException
        E-->>W: ProblemDetail 400
        W-->>H: application/problem+json
    else DTO construit
        W->>C: roll(request)
        C->>M: toCommand(request)
        alt Commande valide
            M-->>C: DiceExpressionCommand
            C->>S: roll(command)
            S-->>C: DiceExpressionResult
            C->>M: toResponse(result)
            M-->>C: DiceExpressionResponse
            C-->>W: réponse
            W-->>H: 200 application/json
        else IllegalArgumentException du mapper ou du domaine
            Note over C,S: Exception propagée à Spring MVC
            W->>E: IllegalArgumentException
            E-->>W: ProblemDetail 400
            W-->>H: application/problem+json
        end
    end
```

Le corps ProblemDetail contient title, status et detail ; type et instance sont facultatifs. L'assemblage Spring Boot réel est implémenté et validé par les tests du bootstrap.

## Démarrage du serveur (implémenté)

Séquence logique de composition : l'ordre exact des opérations internes du conteneur et de l'auto-configuration n'est pas contractuel.

```mermaid
sequenceDiagram
    participant J as JVM
    participant A as DiceRollerApplication
    participant S as Spring Boot / contexte
    participant C as DiceConfiguration
    participant R as DiceExpressionController
    participant T as Tomcat
    J->>A: main(args)
    A->>S: SpringApplication.run
    Note over S,C: Imports explicites et auto-configuration
    S->>C: randomGenerator()
    C-->>S: Random
    S->>C: diceExpressionUseCase(generator)
    C-->>S: DiceExpressionService
    S->>C: diceExpressionRestMapper()
    C-->>S: DiceExpressionRestMapper
    S->>R: Construction avec service et mapper
    Note over S: Enregistrement de RestExceptionHandler et du mapping MVC
    S->>T: Démarrage du serveur embarqué
    S-->>A: Contexte démarré
```

Le port est 8080 par défaut ; les tests HTTP utilisent RANDOM_PORT. Les tests de contexte MOCK ne démarrent pas de serveur réseau.

## Annulation et timeout moteur (cible)

```mermaid
sequenceDiagram
    participant U as UI
    participant F as DiceRollerService
    participant A as Adaptateur HTTP ou Capacitor
    U->>F: roll(request)
    F->>A: roll(request, signal)
    alt Annulation volontaire avant acceptation
        U->>F: Annuler attente
        F->>F: Invalider opération, CANCELLED
    else Timeout technique ou applicatif
        F->>F: Invalider opération, FAILED TIMEOUT
    end
    F->>A: AbortSignal
    Note over A: Désabonnement HTTP ou abandon logique natif
    F-->>U: État terminal unique
    opt Réponse ou rejet tardif
        A-->>F: Fin tardive
        F->>F: Ignorer
    end
```

## Interruption de présentation (cible)

```mermaid
sequenceDiagram
    participant H as Hôte
    participant U as UI
    participant F as DiceRollerService
    participant V as Animation
    Note over F: Résultat valide déjà accepté
    F->>V: animate(result, signal)
    alt Passage volontaire
        U->>F: Passer animation
    else Timeout ou erreur graphique
        V-->>F: Incident ou expiration
    end
    F->>V: AbortSignal et nettoyage
    F->>F: Conserver résultat, COMPLETED
    F-->>U: Présenter mêmes valeurs
    U-->>H: rolled(result) une seule fois
    Note over F,V: Ignorer toute fin tardive
```

Les timeouts techniques HTTP, Capacitor et animation sont respectivement 5, 3 et 5 secondes ; protections applicatives 6, 4 et 6 secondes. La destruction externe nettoie sans nouvel événement ; l'hôte évite la destruction entre acceptation et livraison (ADR 0008). Aucun retry automatique. Voir [ADR 0007](../adr/0007-contrats-typescript-et-communication.md).

## Présentation statique initiale (cible ADR 0009)

```mermaid
sequenceDiagram
    participant H as Hôte
    participant U as dice-ui
    participant F as DiceRollerService
    participant P as DiceRollerPort
    participant N as NoOpDiceAnimationAdapter
    U->>F: roll(request)
    F->>P: roll(request, signal)
    P-->>F: RollResult
    F->>F: Valider et accepter
    F->>N: animate(result, signal)
    N-->>F: Fin immédiate
    F-->>U: COMPLETED et résultat
    U->>U: Afficher HTML/SVG et total
    U-->>H: rolled(result)
```

Les séquences d'interruption graphique concernent les étapes animées ultérieures.
