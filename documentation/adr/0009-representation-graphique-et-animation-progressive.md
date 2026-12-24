# ADR 0009 — Représentation graphique et stratégie d'animation progressive

- Statut : accepté pour la stratégie progressive
- Date : 2026-12-21
- Références : ADR 0001, 0004 à 0008.

## Contexte

La V1 doit être utilisable avant tout développement Three.js. Le moteur Java détermine les résultats ; aucune représentation ne les modifie. Alternatives : 3D immédiate, animation 2D immédiate, représentation statique puis enrichissement. La dernière est retenue.

## Décisions révisées

| Réf. | Décision | Étape |
| --- | --- | --- |
| V01 | HTML/SVG initialement, Three.js ultérieurement. | 1 et 3 |
| V02 | Animation procédurale sans moteur physique externe initialement ; collisions réalistes reportées. | 2 et 3 |
| V03 | SVG des dés, puis géométries 3D procédurales et numérotation. | 1 et 3 |
| V04 | Afficher fidèlement les valeurs Java ; orientation cible interpolée en 3D. | 1 et 3 |
| V05 | Perspective fixe plongeante, cadrage adaptatif envisagé. | 3 |
| V06 | Plateau virtuel avec rebords envisagé. | 3 |
| V07 | Limite graphique configurable ; hypothèse 20 objets physiques, présentation simplifiée au-delà. | 3 |
| V08 | Durée configurable ; hypothèse 2 secondes, compatible avec ADR 0007. | 2 et 3 |
| V09 | Passer ou désactiver les animations ; respect de la réduction de mouvement. | 2 et 3 |
| V10 | SVG statique initial et repli permanent ; texte minimal si nécessaire. | 1 |
| V11 | Sons facultatifs, désactivés par défaut, hors connexion, non bloquants. | 4 |
| V12 | Couleurs des dés et chiffres selon thème, surchargeables ; plateau et matériaux ultérieurs. | 1 et 3 |
| V13 | Optimisation progressive, mesurée sur navigateur et Android. | Toutes |
| V14 | Nettoyage explicite adapté à la technologie, ressources isolées par instance. | Toutes |

Les choix détaillés 3D (physique, géométries, orientations, caméra, plateau, seuils et mesures) seront réexaminés dans un futur ADR consacré à la 3D ; ils ne sont pas des exigences d'implémentation immédiate. Les hypothèses de 20 objets et 2 secondes ne sont pas mesurées.

## Étapes

1. SVG/HTML statique dans dice-ui, aucun Three.js ni animation. Le port DiceAnimationPort reste disponible ; un adaptateur sans animation termine immédiatement. Les résultats restent immuables et proviennent exclusivement du moteur Java.
2. Animation 2D CSS/SVG : défilement des valeurs, ralentissement progressif et résultat définitif, durée initiale configurable de 1,5 seconde, annulation et passage selon ADR 0007. Voir [ADR 0011](0011-representation-graphique-animation-2d.md).
3. Three.js dans dice-animation, géométries, caméra, matériaux et plateau ; adaptateur choisi explicitement par l'hôte.
4. Réalisme, collisions, son et optimisation.

Noms indicatifs : NoOpDiceAnimationAdapter, SvgDiceAnimationAdapter, ThreeJsDiceAnimationAdapter. Créer les classes et bibliothèques progressivement. Aucun type Three.js dans le cœur ou l'UI. Le rendu statique reste dans dice-ui ; les futurs adaptateurs sont isolés derrière le port. Le D10 logique produit des valeurs de 0 à 9 et le D100 de 0 à 99 (règle métier validée le 23 décembre 2026, implémentée et validée localement le 24 décembre 2026). Le D100 se représente par deux D10 : dizaines (00, 10, …, 90) et unités (0 à 9) ; 00 et 0 = 0. Aucun résultat de 100. Voir ADR 0011 pour la distinction entre identification du type et résultat. Le D4 nécessite une convention de lecture adaptée. Préserver toutes les valeurs et leur ordre, sans nouveau tirage en cas de repli.

## Thèmes et ressources

Couleurs SVG via contrat CSS de F12, réactives aux changements de thème. Pour le futur rendu 3D : surcharge graphique explicite, puis thème hôte, puis défaut ; synchronisation explicite des matériaux, textures personnalisées reportées. Mutualisation des géométries et textures, résolution adaptée, pixel ratio plafonné, ombres simples, pas de post-traitement initial, boucle active seulement si nécessaire. Nettoyage des timers, écouteurs, observateurs et boucles ; ressources GPU libérées au démontage définitif. Les détails seront validés expérimentalement.

## Vérifications

TCRDD : affichage de chaque type et valeur, D10 et D100 aux nouvelles bornes, thème, accessibilité, résultat et événements identiques sans animation, erreurs et annulations, indépendance des instances. Les tests WebGL et mesures Android sont reportés à la phase concernée. Aucun prototype graphique ni dépendance ajoutés par cet ADR.
