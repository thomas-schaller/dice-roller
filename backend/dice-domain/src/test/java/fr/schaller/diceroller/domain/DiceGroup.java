package fr.schaller.diceroller.domain;

public class DiceGroup {
    private final int nbRoll;
    private final Dice dice;
    public DiceGroup(Dice dice, int i) {
        nbRoll=i;
        this.dice=dice;
    }

    public int roll() {
        int sum =0;
        for (int i=0; i<nbRoll;i++)
        {
            sum+=dice.roll();
        }
        return sum;
    }
}
