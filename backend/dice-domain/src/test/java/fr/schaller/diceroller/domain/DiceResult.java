package fr.schaller.diceroller.domain;

import java.util.Arrays;
import java.util.Objects;

public record DiceResult(int[] results) {

    public DiceResult
    {
        if (Objects.isNull(results)){
            throw new NullPointerException("les résultats ne doivent pas être null");
        }
        if (results.length < 1){
            throw new IllegalArgumentException("Il doit avoir au moins un résultat");
        }
        if (Arrays.stream(results).anyMatch(i -> i<= 0))
        {
            throw new IllegalArgumentException("les résultats ne doivent pas être inférieur ou égal à 0");
        }
        results = results.clone();
    }

    public int sum() {
        return Arrays.stream(results).sum();
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        DiceResult that = (DiceResult) o;
        return Objects.deepEquals(Arrays.stream(results().clone()).sorted().toArray(), Arrays.stream(that.results().clone()).sorted().toArray());
    }

    @Override
    public int hashCode() {
        return Arrays.hashCode(Arrays.stream(results().clone()).sorted().toArray());
    }
}
