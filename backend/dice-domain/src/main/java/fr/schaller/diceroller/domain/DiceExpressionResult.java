package fr.schaller.diceroller.domain;

import java.util.List;
import java.util.Objects;

public record DiceExpressionResult(List<DiceGroupResult> results) {

    public DiceExpressionResult(List<DiceGroupResult> results) {
        Objects.requireNonNull(
                results,
                "La liste des groupes de dés ne doit pas être nulle");
        if (results.isEmpty()){
            throw new IllegalArgumentException("Il faut au moins un résultat");
        }
        this.results=List.copyOf(results);
    }

    public long total() {
        return results.stream().mapToLong(DiceGroupResult::total).sum();
    }
}
