package fr.schaller.diceroller.domain;

import java.util.Objects;
import java.util.random.RandomGenerator;

public class Dice {
    private final RandomGenerator randomGenerator;
    private final DiceType diceType;

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        Dice dice = (Dice) o;
        return diceType== dice.diceType;
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(getDiceType());
    }

    public Dice(RandomGenerator randomGenerator, DiceType diceType) {
        Objects.requireNonNull(diceType,"le type de dé ne doit pas être null");
        Objects.requireNonNull(randomGenerator,"Le générateur aléatoire ne doit pas être null");
        this.diceType=diceType;
        this.randomGenerator = randomGenerator;

    }

    public DiceType getDiceType()
    {
        return diceType;
    }
    public int roll( ) {
        return randomGenerator.nextInt(diceType.getMinValue(),diceType.getMaxValue()+1);
    }


}
