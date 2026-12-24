package fr.schaller.diceroller.domain;

import java.util.Arrays;
import java.util.Objects;

public record DiceGroupResult(int[] results, int modifier, DiceType type) {

    public DiceGroupResult
    {
        Objects.requireNonNull(results,"les résultats ne doivent pas être null");
        Objects.requireNonNull(type,"le type de dé ne doit pas être null");
        if (results.length < 1 || results.length > DiceGroup.MAX_QUANTITY){
            throw new IllegalArgumentException("Le nombre de résultats doit être compris entre 1 et "+DiceGroup.MAX_QUANTITY);
        }
        results = results.clone();
        if (Arrays.stream(results).anyMatch(i -> i< type.getMinValue() || i > type.getMaxValue()))
        {
            throw new IllegalArgumentException( "Les résultats doivent être compris entre "+type.getMinValue() +" et "
                    + type.getMaxValue()
            );
        }
    }

    public long sum() {
        return Arrays.stream(results).asLongStream().sum();
    }

    public long total(){
        return sum()+modifier();
    }

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        if (this == o) return true;
        DiceGroupResult that = (DiceGroupResult) o;
        return this.type() == that.type() && this.modifier() == that.modifier() && Arrays.equals(sortedResults(), that.sortedResults());
    }

    @Override
    public int[] results() {
        return results.clone();
    }

    private int[] sortedResults(){
        return Arrays.stream(results).sorted().toArray();
    }

    @Override
    public int hashCode() {
        return Objects.hash(Arrays.hashCode(sortedResults()), modifier(),type());
    }
}
