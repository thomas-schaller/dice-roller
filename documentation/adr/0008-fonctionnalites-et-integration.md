# ADR 0008 — Fonctionnalités et intégration

- Statut : accepté
- Date : 2026-12-21
- Références : ADR 0004 à 0007.

## Contexte

Composant Angular réutilisable dans Carnet d'aventure, Gestion-personnage et dice-android. Le moteur Java reste l'autorité. Les décisions décrivent une cible non implémentée.

## Fonctionnalités

| Réf. | Décision |
| --- | --- |
| F01 | Formulaire structuré pour un seul groupe : type, quantité, modificateur. |
| F02 | Saisie textuelle reportée. |
| F03 | Ajout et suppression de groupes reportés. |
| F04 | Réorganisation des groupes reportée. |
| F05 | 1D6 sans modificateur par défaut, surchargeable par l'hôte. |
| F06 | Valeurs individuelles, modificateur et total du groupe. |
| F07 | Conserver le dernier résultat jusqu'à acceptation d'un nouveau résultat valide. |
| F08 | Lancers successifs sans ressaisie. |
| F09 | Aucun lancer concurrent dans une instance ; instances indépendantes autorisées. |
| F10 | Réinitialisation de l'expression initiale et effacement du résultat affiché. |
| F11 | Interface responsive ordinateur, tablette, smartphone. |
| F12 | Thèmes clair/sombre et palette dynamique de l'hôte via variables CSS publiques : couleurs principales, secondaires, surfaces, textes, bordures, boutons, erreurs et sélection ; valeurs par défaut ; aucune dépendance Material. |
| F13 | Clavier, lecteurs d'écran, contrastes et préférence de réduction des animations. |
| F14 | Historique hors V1 ; l'hôte peut conserver les résultats. |

Le domaine, REST, les contrats TypeScript, le service et les adaptateurs conservent 1 à 20 groupes. Dice-ui refuse explicitement les expressions multigroupes en V1, sans troncature. Les limites métier de l'ADR 0007 restent applicables.

## Intégration

| Réf. | Décision |
| --- | --- |
| I01 | request facultatif : expression initiale de l'hôte. |
| I02 | editable contrôle la modification de l'expression. |
| I03 | autoRoll déclenche le premier lancer une seule fois par activation. |
| I04 | Pas d'énumération de modes ; validation stricte : editable et autoRoll ne peuvent être simultanément vrais. |
| I05 | rolled transmet le RollResult complet immuable, une fois par résultat accepté et présenté. |
| I06 | Affichage interne des erreurs moteur et événement rollFailed avec erreur normalisée. |
| I07 | cancelled avant acceptation du résultat ; passer l'animation conserve le résultat et émet rolled. |
| I08 | Composant intégré à une page ou une boîte de dialogue contrôlée par l'hôte. |
| I09 | Seuils, critiques, réussite et conséquences exclusivement sous responsabilité de l'hôte. |
| I10 | Service, état, annulation et scène éventuelle indépendants par instance. |

Valeurs par défaut proposées : request = 1D6, editable = true, autoRoll = false. Signatures à finaliser en TCRDD.

| editable | autoRoll | Validité |
| --- | --- | --- |
| true | false | Manuel modifiable |
| false | false | Manuel verrouillé |
| false | true | Automatique verrouillé |
| true | true | Rejet explicite avant tout appel moteur |

Aucune correction silencieuse. Une erreur de configuration est distincte d'une erreur de lancer. Tester les quatre combinaisons et le déclenchement unique. L'hôte doit éviter de détruire le composant entre acceptation et transmission du résultat ; destruction externe forcée : nettoyage sans nouvel événement (ADR 0007).

```html
<dice-roller [request]="diceRequest()" [editable]="false" [autoRoll]="true"
  (rolled)="handleResult($event)" (rollFailed)="handleError($event)"
  (cancelled)="handleCancellation()" />
```

## Conséquences

Les modes FREE, PRECONFIGURED et AUTOMATIC initialement envisagés sont remplacés par les propriétés ci-dessus. L'hôte choisit le transport et la présentation. Tests des entrées, événements, indépendance, accessibilité, thème dynamique, groupe unique et conservation du résultat. Les signatures et tokens CSS exacts restent à finaliser. Aucun changement de domaine ni d'OpenAPI.

## Évolution du 28 décembre 2026 — Conservation des lancers

F10 est remplacée pour l'interface : le bouton Réinitialiser disparaît au profit
d'une case Conserver, décochée par défaut, à côté du bouton de lancer. La méthode
de réinitialisation reste disponible pour la compatibilité des intégrations.

Dans les trois modes éditables, un nouveau lancer valide remplace le résultat
affiché, sauf si Conserver est cochée : les groupes sont alors ajoutés dans
l'ordre des lancers et leurs totaux sont cumulés. Décocher la case ne modifie pas
l'affichage avant le prochain lancer valide. F07 reste applicable aux erreurs et
annulations avant acceptation. Les demandes verrouillées ne proposent pas le cumul.

I05 demeure inchangée : chaque événement rolled contient exclusivement le résultat
immuable du dernier lancer. Le cumul est une projection locale de dice-ui, sans
changement des contrats, du service applicatif, du moteur Java ni des adaptateurs.
F14 et I09 restent inchangées : aucun historique persistant ni seuil métier.
