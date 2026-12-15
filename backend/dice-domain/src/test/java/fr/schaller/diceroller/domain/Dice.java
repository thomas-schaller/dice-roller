package fr.schaller.diceroller.domain;

import fr.schaller.diceroller.DiceType;

import java.util.random.RandomGenerator;

public class Dice {
    final RandomGenerator randomGenerator;
    final DiceType diceType;
    public Dice(RandomGenerator randomGenerator,DiceType diceType) {
        this.randomGenerator = randomGenerator;
        this.diceType = diceType;
    }

    public int roll( ) {
        return randomGenerator.nextInt(1,diceType.getFaces()+1);
    }
}
