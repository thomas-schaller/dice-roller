package fr.schaller.diceroller.domain;

import java.util.List;
import java.util.Objects;

public record DiceRollResult(List<DiceResult> results) {

    public DiceRollResult(List<DiceResult> results) {
        Objects.requireNonNull(
                results,
                "La liste des groupes de dés ne doit pas être nulle");
        if (results.isEmpty()){
            throw new IllegalArgumentException("Il faut au moins un résultat");
        }
        this.results=List.copyOf(results);
    }

    public int total() {
        return results.stream().mapToInt(DiceResult::total).sum();
    }
}
