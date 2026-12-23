# ADR 0011 — Représentation graphique et animation 2D des dés

- Statut : accepté
- Date : 2026-12-22
- Références : ADR 0001, 0004, 0005, 0006, 0007, 0008, 0009 et 0010.

## Contexte

La première version Web et Android fonctionne avec des SVG statiques. Améliorer l'identification de l'application Android, le choix du type de dé et le retour visuel du lancer, sans attendre Three.js.

## Décisions

| Réf. | Décision |
| --- | --- |
| G01 | Icône Android définitive : trois D6 blancs et bleus en perspective, aux arêtes arrondies, sur fond bleu nuit avec halo lumineux, sans texte. Visuel matriciel validé sur téléphone. |
| G02 | Adaptive Icon standard et ronde : composition couleur matricielle unique en arrière-plan (`drawable-nodpi/dice_launcher_art.png`), premier plan transparent et variante monochrome vectorielle distincte. La fidélité au visuel validé prime sur la séparation des couches couleur. |
| G03 | Remplacer la liste déroulante par un sélecteur visuel à choix unique des D4, D6, D8, D10, D12, D20 et D100. Conserver les libellés accessibles, le clavier, le focus visible et les états sélectionné/désactivé. |
| G04 | Mutualiser les représentations SVG entre le sélecteur et l'affichage animé dans dice-ui ; HTML natif et CDK si nécessaire, couleurs via variables CSS du contrat public. Aucun couplage Android ou Three.js. |
| G05 | Animation 2D : défilement rapide des valeurs, ralentissement progressif, puis affichage exact du résultat accepté. Durée initiale 1,5 seconde, configurable, compatible avec les délais ADR 0007. |
| G06 | Le moteur Java reste seul responsable du résultat métier. Les valeurs intermédiaires sont décoratives ; aucun nouveau lancer métier ni modification du résultat. Préserver valeurs, ordre, modificateurs et total. |
| G07 | D100 représenté par deux D10 (dizaines et unités, 100 = 00 et 0). Conserver le rendu statique comme repli et respecter la réduction de mouvement. |
| G08 | Animation 2D pérenne, sélectionnable indépendamment de la future 3D. Conserver le port DiceAnimationPort, le NoOp et la composition explicite par l'hôte. Isoler les ressources et l'état par instance avant toute animation stateful. |

| G09 | Nom Android localisé par les ressources natives : « Lanceur de dés » en français, « Dice Roller » en anglais et par défaut. Le manifeste référence `app_name` et `title_activity_main`. |

## Cycle de vie et frontières

Conserver le cœur TypeScript indépendant du DOM et d'Angular. Les SVG et leur rendu relèvent de dice-ui ; l'orchestration et l'adaptateur d'animation respectent les frontières ADR 0004 et 0009. Les détails de l'interface de rendu et de son raccordement restent à concevoir avant implémentation, sans imposer de dépendance inverse. Après acceptation du résultat, passer l'animation ou rencontrer une erreur d'animation affiche les mêmes valeurs finales ; respecter les événements et l'annulation définis dans ADR 0007. Nettoyer timers et ressources au démontage. Traiter S02/RV06/RV09 et S09/RV05 avant S13. Pas de modification du domaine Java, du contrat REST ni du pont natif pour ces évolutions graphiques.

## Vérification TCRDD

Tests fonctionnels du choix des sept types, navigation clavier, état désactivé et thèmes ; tests des SVG et du D100 aux bornes ; animation déterministe avec horloge contrôlée, résultat final identique au résultat moteur, passage, réduction de mouvement, erreur, destruction et deux instances indépendantes. Vérifier les parcours Web et Android hors ligne, l'icône sur appareil et les régressions du contrat public. Les tests fonctionnels et leur implémentation restent à réaliser selon la répartition habituelle. S10 : ressources définitives intégrées via PR #15, compilation debug et rendu couleur validés sur téléphone API 36 par le développeur ; traduction française confirmée dans l’APK avec aapt puis sur téléphone. Le rendu monochrome et les autres masques n’ont pas fait l’objet d’une validation spécifique rapportée ; contrôle complémentaire en S14. Les tests fonctionnels S11–S14 restent à réaliser.

## Conséquences

S10 à S14 sont ajoutées à la feuille de route. La durée 2D de 1,5 seconde précise l'hypothèse de durée de l'ADR 0009 ; les paramètres 3D restent à étudier dans un ADR ultérieur. S10 est réalisée sans modification du moteur ni ajout de dépendance. Actualisation documentaire le 23 décembre 2026.
