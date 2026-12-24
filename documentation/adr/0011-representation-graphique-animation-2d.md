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
| G07 | D100 représenté par deux D10 (dizaines et unités, 0 = 00 et 0 ; maximum 99). Conserver le rendu statique comme repli et respecter la réduction de mouvement. |
| G08 | Animation 2D pérenne, sélectionnable indépendamment de la future 3D. Conserver le port DiceAnimationPort, le NoOp et la composition explicite par l'hôte. Isoler les ressources et l'état par instance avant toute animation stateful. |

| G09 | Nom Android localisé par les ressources natives : « Lanceur de dés » en français, « Dice Roller » en anglais et par défaut. Le manifeste référence `app_name` et `title_activity_main`. |

## Décisions S11 — SVG (validées le 23 décembre 2026)

| Réf. | Décision |
| --- | --- |
| SVG01 | SVG natifs sans dépendance graphique externe. |
| SVG02 | Composant Angular standalone commun dans dice-ui. |
| SVG03 | Géométrie spécifique à chaque type de dé. |
| SVG04 | Valeur facultative fournie par le parent ; sans valeur, afficher numériquement le nombre de faces. Zéro est une valeur présente, distincte de l'absence de valeur. |
| SVG05 | D6 : points par défaut ou chiffres, configurables par l'hôte pour les résultats ; sans valeur, afficher 6 en chiffres. |
| SVG06 | D100 : deux D10 ; sans valeur, afficher 10 et 0 pour identifier le type ; avec valeur, afficher dizaines et unités. |
| SVG07 | Couleurs personnalisables par variables CSS. |
| SVG08 | Dimensions adaptables au conteneur. |
| SVG09 | Présentation uniquement, sans état métier ni tirage aléatoire. |
| SVG10 | Accessibilité et compatibilité SSR. |

L'API précise, les règles de validation des inputs et les géométries définitives restent à concevoir.

## Évolution métier — bornes des dés

Décision validée le 23 décembre 2026, non implémentée à cette date. Elle remplace la convention antérieure 1–10 et 1–100.

| Type | Minimum | Maximum |
| --- | ---: | ---: |
| D4 | 1 | 4 |
| D6 | 1 | 6 |
| D8 | 1 | 8 |
| D10 | 0 | 9 |
| D12 | 1 | 12 |
| D20 | 1 | 20 |
| D100 | 0 | 99 |

Le nombre de faces et les identifiants de types ne changent pas. Le moteur Java reste la source du résultat ; le zéro est valide uniquement pour les valeurs individuelles D10 et D100. Les modificateurs et totaux conservent leurs règles. Exemples D100 : 0 = 00 et 0 ; 3 = 00 et 3 ; 10 = 10 et 0 ; 47 = 40 et 7 ; 99 = 90 et 9. Aucun résultat individuel de 100. L'identification du D100 sans valeur (10 et 0) n'est pas un résultat de lancer.

Avant S11, faire évoluer en TCRDD le domaine Java (génération et validation par type), les tests applicatifs, REST/OpenAPI, le contrat et les validations TypeScript, les affichages existants et les tests des transports HTTP et Capacitor. Cette modification est incompatible avec l'ancienne sémantique des résultats D10/D100 : coordonner les versions des producteurs et consommateurs, sans conversion silencieuse. Implémentation réalisée et validée localement le 24 décembre 2026 ; voir le bilan du prérequis dans la feuille de route.

## Cycle de vie et frontières

Conserver le cœur TypeScript indépendant du DOM et d'Angular. Les SVG et leur rendu relèvent de dice-ui ; l'orchestration et l'adaptateur d'animation respectent les frontières ADR 0004 et 0009. Les détails de l'interface de rendu et de son raccordement restent à concevoir avant implémentation, sans imposer de dépendance inverse. Après acceptation du résultat, passer l'animation ou rencontrer une erreur d'animation affiche les mêmes valeurs finales ; respecter les événements et l'annulation définis dans ADR 0007. Nettoyer timers et ressources au démontage. Traiter S02/RV06/RV09 et S09/RV05 avant S13. Les évolutions purement graphiques ne modifient pas le moteur. En revanche, la nouvelle règle métier D10/D100 a fait l'objet d'une évolution préalable du domaine et des contrats, avec vérification REST et native.

## Vérification TCRDD

Tests fonctionnels du choix des sept types, navigation clavier, état désactivé et thèmes ; tests des SVG et du D100 aux bornes ; animation déterministe avec horloge contrôlée, résultat final identique au résultat moteur, passage, réduction de mouvement, erreur, destruction et deux instances indépendantes. Vérifier les parcours Web et Android hors ligne, l'icône sur appareil et les régressions du contrat public. Les tests fonctionnels et leur implémentation restent à réaliser selon la répartition habituelle. S10 : ressources définitives intégrées via PR #15, compilation debug et rendu couleur validés sur téléphone API 36 par le développeur ; traduction française confirmée dans l’APK avec aapt puis sur téléphone. Le rendu monochrome et les autres masques n’ont pas fait l’objet d’une validation spécifique rapportée ; contrôle complémentaire en S14. Les tests fonctionnels S11–S14 restent à réaliser.

## Conséquences

S10 à S14 sont ajoutées à la feuille de route. La durée 2D de 1,5 seconde précise l'hypothèse de durée de l'ADR 0009 ; les paramètres 3D restent à étudier dans un ADR ultérieur. S10 est réalisée sans modification du moteur ni ajout de dépendance. Actualisation documentaire le 23 décembre 2026.
