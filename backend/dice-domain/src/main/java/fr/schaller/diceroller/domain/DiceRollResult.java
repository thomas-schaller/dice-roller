package fr.schaller.diceroller.domain;

import java.util.List;
import java.util.Objects;

public record DiceRollResult(List<DiceResult> diceResults) {

    public DiceRollResult(List<DiceResult> diceResults) {
        if (Objects.isNull(diceResults)){
            throw new NullPointerException("La liste des résultats de dé ne doit pas être nulle");
        }
        if (diceResults.isEmpty()){
            throw new IllegalArgumentException("Il faut au moins un résultat");
        }
        this.diceResults=List.copyOf(diceResults);
    }

    public  List<DiceResult> results() {
        return List.copyOf(diceResults);
    }

    public int total() {
        return diceResults.stream().mapToInt(DiceResult::total).sum();
    }
}
