package fr.schaller.diceroller.domain;

import java.util.Arrays;

public record DiceResult(int[] results) {

    public DiceResult
    {
        results = results.clone();
    }

    public int sum() {
        return Arrays.stream(results).sum();
    }
}
