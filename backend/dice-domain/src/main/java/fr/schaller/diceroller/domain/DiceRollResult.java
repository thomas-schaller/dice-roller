package fr.schaller.diceroller.domain;

import java.util.List;
import java.util.Objects;

public record DiceRollResult(List<DiceGroupResult> results) {

    public DiceRollResult(List<DiceGroupResult> results) {
        Objects.requireNonNull(
                results,
                "La liste des groupes de dés ne doit pas être nulle");
        if (results.isEmpty()){
            throw new IllegalArgumentException("Il faut au moins un résultat");
        }
        this.results=List.copyOf(results);
    }

    public int total() {
        return results.stream().mapToInt(DiceGroupResult::total).sum();
    }
}
