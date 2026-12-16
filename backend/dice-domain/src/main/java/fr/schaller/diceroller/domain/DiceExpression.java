package fr.schaller.diceroller.domain;

import java.util.List;
import java.util.Objects;

public class DiceExpression {
    private final List<DiceGroup> diceGroups;
    public static final int MAX_GROUP = 20;
    public DiceExpression(List<DiceGroup> groups) {
        Objects.requireNonNull(groups,"la liste des groupes de dé ne doit pas etre nulle");
        if (groups.isEmpty() || groups.size() > MAX_GROUP){
            throw new IllegalArgumentException("la liste de DiceGroup ne doit pas etre vide");
        }
        diceGroups= List.copyOf(groups);
    }

    public DiceExpressionResult roll() {
        return new DiceExpressionResult(diceGroups.stream().map(DiceGroup::roll).toList());
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        DiceExpression that = (DiceExpression) o;
        return Objects.equals(diceGroups, that.diceGroups);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(diceGroups);
    }
}
