package fr.schaller.diceroller.domain;

import java.util.List;
import java.util.Objects;

public record DiceRollResult(List<DiceResult> results) {

    public DiceRollResult(List<DiceResult> results) {
        if (Objects.isNull(results)){
            throw new NullPointerException("La liste des résultats de dé ne doit pas être nulle");
        }
        if (results.isEmpty()){
            throw new IllegalArgumentException("Il faut au moins un résultat");
        }
        this.results=List.copyOf(results);
    }

    public int total() {
        return results.stream().mapToInt(DiceResult::total).sum();
    }
}
