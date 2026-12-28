# ADR 0012 — Composant SVG DiceFace

- Statut : accepté ; implémenté et validé localement le 26 décembre 2026 ; fusion en attente.
- Date : 2026-12-24
- Références : ADR 0004, 0005, 0006, 0007, 0009, 0011.

## Contexte

Mutualiser les représentations statiques pour les résultats, le sélecteur S12 et les animations S13, sans coupler la présentation au moteur.

## Décisions validées

| Réf. | Décision |
| --- | --- |
| SVG01 | SVG natifs sans dépendance graphique externe. |
| SVG02 | Composant standalone commun dans dice-ui. |
| SVG03 | Géométrie propre à chaque type ; références validées dans [dice-svg](../frontend/dice-svg/). |
| SVG04 | Valeur facultative fournie par le parent ; absence = identification numérique du type ; zéro distinct de l'absence. |
| SVG05 | D6 à points par défaut pour un résultat valide, mode numérique configurable ; absence = chiffre 6. |
| SVG06 | D100 : absence = un seul dé marqué 100 ; résultat = deux D10 ; résultat 0 = 00 et 0, 3 = 00 et 3, 10 = 10 et 0, 99 = 90 et 9. |
| SVG07 | Personnalisation via variables CSS. |
| SVG08 | Dimensions adaptables au conteneur. |
| SVG09 | Présentation uniquement, sans état métier ni tirage aléatoire. |
| SVG10 | Accessibilité et compatibilité SSR. |
| SVG11 | Solution B : vérifier entier et bornes DICE_BOUNDS ; valeur invalide = ? et style d'erreur, libellé traduit ; aucune correction silencieuse ; retour au rendu normal dès valeur valide. |
| SVG12 | Solution A : aucun output ni effet de bord. |
| SVG13 | Solution C : dimensions CSS uniquement, ratio 1:1 par dé, 2:1 pour un résultat D100 ; conserver les proportions SVG. |
| SVG14 | Solution A : neuf variables CSS publiques avec valeurs par défaut ; aucun input graphique. |
| SVG15 | Solution C : informatif par défaut, décoratif sur demande ; FR/EN, un seul libellé D100, pas de focus ni aria-live propre ; D4 annonce uniquement le résultat réel. |
| SVG16 | Solution B : D4 détaillé uniquement pour résultat valide et largeur >= 95 px ; absence = 4 seul ; invalide = ? seul. |
| SVG17 | Classe DiceFace, sélecteur dice-face, standalone, OnPush, encapsulation Emulated, export public ; cinq inputs, aucun output ni méthode publique supplémentaire. |

## Contrat public

```typescript
export type D6DisplayMode = 'pips' | 'numeric';

// Inputs de DiceFace
readonly type = input.required<DiceType>();
readonly value = input<number>();
readonly d6DisplayMode = input<D6DisplayMode>('pips');
readonly language = input<DiceLanguage>('fr');
readonly decorative = input<boolean>(false);
```

Réutiliser DiceType et DICE_BOUNDS de dice-contracts et DiceLanguage de dice-ui. Exporter DiceFace et D6DisplayMode dans public-api.ts. Aucun service applicatif, port de lancer ou d'animation injecté.

## Thème

Variables publiques : `--dice-face-fill`, `--dice-face-stroke`, `--dice-face-stroke-width`, `--dice-face-ink`, `--dice-face-font-family`, `--dice-face-font-weight`, `--dice-face-error-fill`, `--dice-face-error-stroke`, `--dice-face-error-ink`. Valeurs par défaut fournies par le composant ; surcharge CSS par l'hôte. Les couleurs des SVG de référence sont illustratives.

## Géométries

Voir les spécifications [D4](../frontend/dice-svg/d4.md), [D6](../frontend/dice-svg/d6.md), [D8](../frontend/dice-svg/d8.md), [D10 et D100](../frontend/dice-svg/d10.md), [D12](../frontend/dice-svg/d12.md), [D20](../frontend/dice-svg/d20.md). D4 : container query CSS à 95 px, sans ResizeObserver. D8 : sommets latéraux (18,62) et (122,62), chiffre 48. D10/D100 : sommet inférieur (70,135), chiffre 40 (32 pour 100). D12 : rayon central 50, chiffre 50. D20 : largeur centrale 94, sommet Y=34, chiffre 39.

## Accessibilité

Mode informatif : rôle img et libellé traduit, par exemple « Dé à 8 faces : 5 » / « Eight-sided die: 5 », sans valeur « Dé à 8 faces » / « Eight-sided die », invalide « Dé à 8 faces : valeur invalide » / « Eight-sided die: invalid value ». D100 : « Dé à 100 faces : 42 » / « Percentile die: 42 ». Une seule image logique ; ne pas annoncer les chiffres secondaires du D4 ni les deux SVG du D100 séparément. Mode décoratif : aria-hidden=true, libellé porté par le parent. Changement de langue réactif ; aucun focus clavier ni aria-live propre.

## Vérification prévue

TDD/TCRDD : tests fonctionnels et implémentation par le développeur, tests techniques/défensifs et intégration selon la répartition habituelle. Couvrir les sept types, absence et zéro, bornes explicites, fractions/NaN/Infinity, retour à une valeur valide, D6 points/chiffres, D100 dizaines/unités, D4 compact/détaillé à 94/95 px et redimensionnement, libellés FR/EN, mode décoratif, isolation des instances, thèmes et compatibilité SSR. Les tests de dimensions CSS nécessitent un navigateur réel. Les contrôles ont été réalisés sur la branche S11 ; voir le bilan ci-dessous.

## Conséquences

Pas de nouveau module ni dépendance externe. S12 et S13 réutiliseront DiceFace ; les décisions de sélection et d'animation restent dans ADR 0011. La conception, l'implémentation et la validation locale de S11 sont terminées. La fusion reste soumise à la PR et à la CI.

## Bilan de validation — 26 décembre 2026

Le développeur confirme le succès de `pnpm check`, des parcours Playwright,
du rendu D4 à 94/95 px, des contrôles visuels Web, des 17 contrôles manuels
Android hors connexion et des tests instrumentés Android. Le contrôle
`pnpm verify:packages` réussit également avec le rendu SSR du package compilé
via `renderApplication` dans un consommateur indépendant. Les applications
restent CSR. La CI distante et la fusion ne sont pas encore confirmées.
