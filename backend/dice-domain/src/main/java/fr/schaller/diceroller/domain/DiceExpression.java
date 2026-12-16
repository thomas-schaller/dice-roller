package fr.schaller.diceroller.domain;

import java.util.List;
import java.util.Objects;

public class DiceExpression {
    private final List<DiceGroup> diceGroups;

    public DiceExpression(List<DiceGroup> groups) {
        Objects.requireNonNull(groups,"la liste des groupes de dé ne doit pas etre nulle");
        if (groups.isEmpty()){
            throw new IllegalArgumentException("la liste de DiceGroup ne doit pas etre vide");
        }
        diceGroups= List.copyOf(groups);
    }

    public DiceExpressionResult roll() {
        return new DiceExpressionResult(diceGroups.stream().map(DiceGroup::roll).toList());
    }
}
