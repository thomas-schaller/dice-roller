package fr.schaller.diceroller.domain;

import java.util.Objects;
import java.util.random.RandomGenerator;

public class Dice {
    private final RandomGenerator randomGenerator;
    private final DiceType diceType;
    public Dice(RandomGenerator randomGenerator,DiceType diceType) {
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
        return randomGenerator.nextInt(1,diceType.getFaces()+1);
    }
}
