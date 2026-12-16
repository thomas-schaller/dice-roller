package fr.schaller.diceroller.domain;

import java.util.Objects;
import java.util.random.RandomGenerator;

public class Dice {
    private final RandomGenerator randomGenerator;
    private final DiceType diceType;
    public Dice(RandomGenerator randomGenerator,DiceType diceType) {
        if (Objects.nonNull(diceType) && Objects.nonNull(randomGenerator) ){
            this.randomGenerator = randomGenerator;
            this.diceType = diceType;
        } else {
            throw new NullPointerException(randomGenerator + " " + diceType);
        }
    }

    public DiceType getDiceType()
    {
        return diceType;
    }
    public int roll( ) {
        return randomGenerator.nextInt(1,diceType.getFaces()+1);
    }
}
