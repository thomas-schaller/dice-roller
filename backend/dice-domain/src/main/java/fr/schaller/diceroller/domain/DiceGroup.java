package fr.schaller.diceroller.domain;

import java.util.Objects;

public class DiceGroup {
    private final int quantity;
    private final Dice dice;
    private final int modifier ;
    public DiceGroup(Dice dice, int quantity) {
        this(dice,quantity,0);
    }

    public DiceGroup(Dice dice, int quantity, int modifier) {
        this.dice = Objects.requireNonNull(dice, "un dé ne doit pas être null");
        if ( quantity<= 0) {
            throw new IllegalArgumentException("la quantité doit être strictement supérieur à 0");
        }
        this.quantity=quantity;
        this.modifier=modifier;
    }

    public DiceGroupResult roll() {
        int [] results = new int[quantity];
        for (int i=0; i<quantity;i++)
        {
            results[i]=dice.roll();
        }
        return new DiceGroupResult(results,modifier,dice.getDiceType());
    }
}
