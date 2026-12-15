package fr.schaller.diceroller.domain;

import java.util.Objects;

public class DiceGroup {
    private final int quantity;
    private final Dice dice;
    public DiceGroup(Dice dice, int quantity) {
        if (Objects.isNull(dice)) {
            throw new NullPointerException(" object Dice is null");
        }
        if ( quantity<= 0) {
         throw new IllegalArgumentException("quantity must be bigger thant 0");
        }
        this.quantity=quantity;
        this.dice=dice;
    }

    public int roll() {
        int sum =0;
        for (int i=0; i<quantity;i++)
        {
            sum+=dice.roll();
        }
        return sum;
    }
}
