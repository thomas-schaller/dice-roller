# ADR 0013 — Identité visuelle Dice Roller

- Statut : accepté le 27 décembre 2026.
- Remplace les décisions G01 et G02 de l'ADR 0011 ; les autres décisions restent applicables.

## Décision

![Logo Dice Roller](../../frontend/branding/dice-roller.svg)

Le logo E validé est un carré arrondi vert émeraude `#256347`, contenant un D géométrique massif vert sauge `#B7D59B`, avec cinq points en quinconce du même vert que le fond. Aucun contour, dégradé, ombre ou effet de relief. Les deux couleurs sont déjà présentes dans la palette de dice-ui et restent indépendantes du thème sélectionné (clair/sombre ou futur thème personnalisé). Le symbole remplace les trois dés bleus de l'identité précédente.

## Déclinaisons et maintenance

- Source unique : `frontend/branding/dice-roller.svg`. Les deux hôtes Angular servent directement ce SVG depuis les assets communs, dans le favicon et l'en-tête. Les ICO multi-résolutions sont conservés comme repli.
- Android : icônes matricielles standard et rondes aux cinq densités, fond émeraude opaque et premier plan vectoriel avec cinq évidements réels pour les icônes adaptatives. Le D entier est contenu dans le cercle de sécurité de 66 dp sur un calque de 108 dp. Les formes finales sont déterminées par le lanceur. La couche monochrome reprend le D et ses cinq évidements, sans couleurs imposées, pour les icônes thématiques du système.
- Démarrage natif : logo centré (carré arrondi conservé) sur un fond fixe vert sombre `#16231E`. Le drawable vectoriel de 288 dp est contenu dans le cercle de sécurité de 192 dp. Le thème AndroidX SplashScreen l'utilise explicitement ; les anciens PNG de démarrage, portrait et paysage, sont également régénérés.
- Le script de génération n'ajoute pas de dépendance à l'exécution de l'application. Les sorties sont versionnées et vérifiées en CI ; pas de génération requise pour un build courant.

Depuis `frontend/` :

```bash
python3 -m venv /tmp/dice-branding
/tmp/dice-branding/bin/pip install -r branding/requirements.txt
/tmp/dice-branding/bin/python tools/generate-branding.py
/tmp/dice-branding/bin/python tools/generate-branding.py --check
```

Le générateur accepte la géométrie volontairement simple du SVG maître. Une modification de sa structure peut nécessiter d'étendre le générateur. Le contrôle compare les pixels des PNG/ICO et les XML générés, indépendamment de la compression PNG.

## Validation

Vérifier sur Android réel les masques de lanceur (rond, carré arrondi), les icônes thématiques, ainsi que le démarrage à froid et en rotation. Vérifier également l'en-tête sur les deux thèmes, le favicon et le rendu en petite taille. Aucun changement de fonctionnalité, de contrat public ou de nom localisé.
