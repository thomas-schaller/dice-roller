# Feuille de route

Les étapes sont des objectifs, sauf celles explicitement marquées terminées. Le développement suit TCRDD, avec tests et intégration progressive selon ADR 0006.

| Étape | Objectif                                                                                                           | État                                                                                                                          |
| ----- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| 1     | Domaine, application, REST et bootstrap Java                                                                       | Terminé, tests et démarrage confirmés localement                                                                              |
| 2     | Conception frontend ADR 0004 à 0011                                                                                | Décisions validées, documentation en revue                                                                                    |
| 3     | Prototype de compatibilité Java / Android                                                                          | Réalisé : moteur partagé et pont Capacitor validés sur API 36 ; minimum déclaré API 35                                        |
| 4     | Initialisation workspace Angular, versions compatibles, qualité et CI                                              | W01/W02/W03 réalisés ; environnement TCRDD validé localement, CI frontend distante réussie, CI backend/natif à terminer ; protection de main validée |
| 5     | Contrats et service applicatif TypeScript, adaptateur sans animation                                               | Implémentés et testés localement                                                                                              |
| 6     | Adaptateur HTTP, évolution des codes d'erreur Java et OpenAPI (C04) avant finalisation                             | Adaptateur implémenté et parcours réel validé ; évolution Java/OpenAPI C04 à réaliser côté backend                            |
| 7     | Interface groupe unique, SVG statique, thèmes, accessibilité et événements                                         | Implémentés ; tests composant et navigateur locaux validés                                                                    |
| 8     | Intégration dans Carnet d'aventure                                                                                 | À faire                                                                                                                       |
| 9     | Application Android hors connexion, adaptateur natif et APK signé                                                  | APK debug validé sur API 36, y compris après redémarrage en mode avion ; essai API 35 et distribution signée à terminer       |
| 10    | Refonte Carnet d'aventure / Gestion-personnage, déplacement de la création de personnage et intégration du lanceur | À faire                                                                                                                       |
| 11    | Sélecteur visuel et animation 2D                                                                                   | S11 intégrée, S12 implémentée, S13 et S14 à réaliser                                                                                                                     |
| 12    | Animation 3D Three.js et enrichissements                                                                           | Ultérieur ; ADR 3D à étudier                                                                                                |

Dice-app sert de banc de développement et de tests ; déploiement public facultatif. La distribution Maven/npm, JAR, image Docker et APK est mise en place progressivement selon les besoins d'intégration et ADR 0010. La CI frontend distante a réussi sur 8b0097c ; la CI backend/natif, le parcours REST réel distant restent à terminer ; la protection de main est validée. Le minimum Android retenu est Android 15 (API 35) ; l’exécution du prototype a été validée sur API 36, et un essai sur API 35 reste à faire. Les versions frontend, seuils graphiques et signatures non finalisées seront vérifiés lors des étapes correspondantes.

La gestion multigroupe UI, la saisie textuelle et l'historique restent hors V1. Le backend et les contrats conservent le support multigroupe.

## Bilan du prototype Android — 21 décembre 2026

Le prototype [android-compatibility](../prototypes/android-compatibility/README.md)
embarque les vrais modules `dice-domain` et `dice-application` via Maven Local,
sans Spring Boot ni réseau. La compilation, les tests du pont natif, les dés,
groupes et modificateurs ont été validés sur le téléphone API 36. Le premier
lancer a aussi été confirmé manuellement après réouverture en mode avion.

Le `minSdkVersion` passe de 26 à 35 pour refuser l’installation sur les systèmes
sans l’API native `RandomGenerator`. Le support des versions antérieures est
reporté et ne bloque pas l’étape 4. L’interface multigroupe du prototype est un
outil de validation ; le périmètre frontend V1 reste inchangé. L’APK release et
les canaux de distribution de l’étape 9 restent à mettre en place.

## Workspace frontend — W01/W02

Le [workspace Angular CLI](../frontend/README.md) est initialisé, sans projet
exécutable. Versions : Angular 22.3.4, CLI 22.3.2, Node 26.15.1 LTS,
TypeScript 6.0.3, pnpm 12.30.1 et RxJS 7.8.2. L’installation figée, la lecture de
la configuration et une génération d’application à blanc ont été validées.
Les répertoires préparatoires `.gitkeep` sont conservés sans déclarations de
projets fictifs dans `angular.json`.

W03 a créé les neuf squelettes de projets. W04 renforcera TypeScript ; W05/W06
traiteront qualité et frontières ; W07/W08 les environnements de tests ; W09 le
workflow TCRDD ; W10/W11 la CI et la protection de main ; W12 la validation globale.
Aucun build d’application ni test fonctionnel Angular n’est annoncé à l’étape W02.
Le prototype Android et ses versions restent indépendants.

## W03 — Projets frontend et packaging

Les neuf squelettes sont créés : trois bibliothèques TypeScript pures, quatre
bibliothèques Angular et deux hôtes privés. Le choix du monorepo pnpm et
l’indépendance Angular de `dice-animation` sont consignés dans les ADR 0004/0005.
Le builder officiel Angular 22 remplace ng-packagr désormais déprécié.

Le contrôle `pnpm verify:packages` nettoie et compile les neuf projets, vérifie
les sept archives et compile un consommateur Angular hors workspace. Les
références `workspace:*` sont converties, les déclarations de types et imports
ESM sont utilisables et les imports profonds sont refusés. Voir le
[README frontend](../frontend/README.md) et le [packaging](frontend/packaging.md).

Le premier composant et les deux hôtes sont des squelettes techniques. Aucun
lancer TypeScript ni adaptateur opérationnel n’est développé. Le socle de qualité
et de tests est maintenant préparé (voir ci-dessous) ; les fonctionnalités et
l’assemblage natif final restent à réaliser. Les avertissements transitifs de l’outillage sont documentés.

## Préparation au développement fonctionnel TCRDD

Le socle local ajoute typage strict renforcé, ESLint/Stylelint/Prettier,
contrôles architecturaux avec fixtures, Vitest Node/TestBed, couverture V8,
parcours Playwright technique et commandes de microcycle. Le fonctionnement de
git-gamble est vérifié hors du dépôt. Le développeur conserve la réalisation
des tests et implémentations fonctionnels.

La CI frontend réutilisable a réussi sur GitHub ; la protection de main est validée ;
les contrôles backend/natifs distants restent à mettre en place. Les suites système,
OpenAPI et natives plus complètes seront ajoutées avec leurs fonctionnalités.
Voir le [guide TCRDD](frontend/tcrdd.md).

## Frontend V1

Les neuf projets contiennent désormais les contrats, l’orchestration avec état,
les providers Angular, le composant groupe unique et ses SVG, les deux transports
et les compositions Web/Android. Les trois parcours navigateur déterministes et
le parcours avec le vrai backend Java ont réussi localement. Les workers Angular,
Vitest, Playwright et Gradle sont limités à un pour la machine de 8 Go.
Voir le [guide d’intégration V1](frontend/integration-v1.md).

## Validation Android finale

Le 22 décembre 2026, les deux tests instrumentés et le contrôle de l’interface
avec les sept types de dés ont réussi sur téléphone API 36. Le redémarrage complet
en mode avion, Wi-Fi désactivé, et la réinitialisation en 1D6 ont été validés.
Le moteur Java est embarqué et aucun serveur REST n’est requis. L’essai API 35
et la signature/publication release restent distincts de cette validation debug.

## Revue technique V1 — 22 décembre 2026

Voir [la revue et le plan de stabilisation](revue-technique-v1.md). La CI frontend distante est verte ; elle ne valide pas Maven ni le pont natif. Les actions RV01 à RV14 sont proposées avant intégration et distribution selon leur priorité.

## Protection de main — S04 / RV07

Terminée le 22 décembre 2026 : ruleset actif, PR obligatoire, CI status requis, branche à jour, aucun bypass, suppression et force push interdits. Vérification API effectuée ; pas de test de fusion en échec. La finalisation de la CI (S03) reste distincte.

## Évolutions graphiques validées — ADR 0011

Voir [ADR 0011](adr/0011-representation-graphique-animation-2d.md). S10 est terminée ; S11 est intégrée et S12 implémentée. S13 et S14 restent à réaliser.

| Tâche | Objectif | Dépendances / validation |
| --- | --- | --- |
| S10 | Icône Android trois D6 en perspective, Adaptive Icon, monochrome et nom localisé | Terminé ; PR #15 fusionnée, rendu couleur et nom français validés sur appareil |
| S11 | Représentations SVG mutualisées | Implémentée et validée localement : Web, Android hors connexion, SSR et packaging ([ADR 0012](adr/0012-composant-svg-dice-face.md)) ; fusion en attente |
| S12 | Sélecteur visuel à choix unique | Implémenté avec DiceFace et des boutons radio natifs. Tests Angular et Playwright |
| S13 | Animation 2D, durée initiale 1,5 s configurable | S11, S02 et S09 ; résultat Java inchangé, isolation, annulation et repli |
| S14 | Tests d'intégration et validation Android | S10–S13 ; Web, Android hors ligne, accessibilité et régressions |

S10, S11 et l’évolution métier des bornes D10/D100 sont intégrées. S13 intervient après consolidation du cycle de vie et isolation des animations. La 3D reste ultérieure ; l'animation 2D reste disponible.

### S10 — Icône Android et nom localisé — terminé le 23 décembre 2026

Évolution du 27 décembre 2026 : identité E validée, D à cinq points vert sauge sur carré arrondi émeraude, déclinée sur les deux applications. Voir [ADR 0013](adr/0013-identite-visuelle-dice-roller.md). Validation sur appareil de cette nouvelle identité à effectuer.

La PR #15 est fusionnée dans main. Le visuel initial représentait trois D6 en perspective sur fond bleu lumineux. Les deux Adaptive Icons utilisaient la composition matricielle `drawable-nodpi/dice_launcher_art.png` en arrière-plan, un premier plan transparent et une variante monochrome vectorielle distincte. Les anciens PNG de secours étaient conservés ; le minimum API 35 reste inchangé.

Le nom natif est « Lanceur de dés » en français et « Dice Roller » en anglais et par défaut. Les ressources françaises sont dans `values-fr/strings.xml`. La compilation debug et le rendu couleur ont été validés par le développeur sur son téléphone API 36. La commande aapt dump badging a confirmé les libellés français et par défaut ; le nom français est ensuite apparu correctement sur le téléphone. Le rendu monochrome, les autres masques et le changement vers l’anglais sur appareil restent à vérifier en S14. Aucun nouvel essai API 35 ni APK release signé n’est annoncé.

Prochaine étape graphique : S11, représentations SVG mutualisées des sept types de dés, après intégration de l’évolution métier ci-dessous dans main (PR #17 fusionnée).

## Prérequis métier de S11 — bornes D10 et D100

Décision validée le 23 décembre 2026, réalisée en TCRDD : D10 de 0 à 9, D100 de 0 à 99 ; autres dés inchangés. Le D100 00 et 0 vaut zéro. Voir ADR 0009 et 0011. Les dix décisions SVG01 à SVG10 sont validées ; le contrat public précis reste à concevoir.

Ordre de réalisation : domaine Java et tests de bornes, application et REST/OpenAPI, contrats et validations TypeScript, affichage existant et tests d'intégration HTTP/Capacitor. Vérifier zéro valide pour D10/D100, rejet de 10/100 respectivement, rejet de zéro pour les autres dés, totaux et modificateurs, cohérence Web/Android. Coordonner les versions car la sémantique du contrat change. Code et OpenAPI actualisés. Le 24 décembre 2026, le développeur confirme les tests Maven, Vitest, Playwright simulé et réel, les trois tests instrumentés Android API 36 via ADB sans attribution automatique des permissions, la validation manuelle avec et sans mode avion et les contrôles typecheck, lint, format et architecture. PR #17 fusionnée dans main ; résultat CI non vérifié indépendamment ici. S11 : implémentation et validation locale terminées le 26 décembre 2026 ; fusion en attente.

## S11 — Représentations SVG mutualisées — 26 décembre 2026

DiceFace est exporté par dice-ui et intégré dans DiceRoller. Les sept types,
le D4 responsive, les thèmes, les traductions et les contrôles qualité sont
validés localement. Le développeur confirme Playwright, les 17 contrôles
manuels Android hors connexion, les tests instrumentés et le packaging avec
rendu SSR. S12 réutilise ces SVG dans le sélecteur de type de dé.
La CI distante et la fusion restent à confirmer.
