package fr.schaller.diceroller.domain;

import java.util.Objects;

public class DiceGroup {
    private final int quantity;
    private final Dice dice;
    private final int modifier ;
    public static final int MAX_QUANTITY=100;
    public DiceGroup(Dice dice, int quantity) {
        this(dice,quantity,0);
    }

    public DiceGroup(Dice dice, int quantity, int modifier) {
        this.dice = Objects.requireNonNull(dice, "un dé ne doit pas être null");
        if ( quantity<= 0 || quantity > MAX_QUANTITY) {
            throw new IllegalArgumentException("la quantité doit être strictement supérieur à 0 et inférieur à "+MAX_QUANTITY);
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

    @Override
    public boolean equals(Object o) {
        if (o == null || getClass() != o.getClass()) return false;
        DiceGroup diceGroup = (DiceGroup) o;
        return quantity == diceGroup.quantity && modifier == diceGroup.modifier && Objects.equals(dice, diceGroup.dice);
    }

    @Override
    public int hashCode() {
        return Objects.hash(quantity, dice, modifier);
    }
}
