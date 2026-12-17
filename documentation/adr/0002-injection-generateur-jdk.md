# ADR 0002 — Fournir directement le générateur du JDK

**Statut** — Accepté.

## Contexte

DiceExpressionService et Dice utilisent l'interface java.util.random.RandomGenerator. Le module dice-adapter-random ne contient aucune implémentation.

## Décision

Supprimer ce module et ses références Maven. Fournir une implémentation de RandomGenerator depuis dice-bootstrap côté serveur et depuis l'assemblage du plugin côté Android. Conserver l'injection par constructeur et les tests déterministes existants.

## Conséquences

Moins de modules et aucune dépendance supplémentaire. Le choix concret du générateur reste ouvert ; sa sûreté en concurrence côté REST et la compatibilité Android devront être vérifiées. Un adaptateur pourra être introduit si un besoin spécifique apparaît.
