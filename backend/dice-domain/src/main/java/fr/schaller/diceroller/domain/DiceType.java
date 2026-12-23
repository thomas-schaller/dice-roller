package fr.schaller.diceroller.domain;

import java.util.Arrays;

public enum DiceType {
    D4(4,1,4), D6(6,1,6), D8(8,1,8), D10(10,0,9), D12(12,1,12), D20(20,1,20), D100(100,0,99);

    private final int faces;
    private final int minValue;
    private final int maxValue;


    DiceType(int faces,int minValue, int maxValue) {
        this.faces = faces;
        this.minValue = minValue;
        this.maxValue = maxValue;
    }

    public static DiceType fromFaces(int faces) {
        return Arrays.stream(values())
                .filter(type -> type.getFaces() == faces)
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "Nombre de faces de dé non supporté: " + faces));
    }

    public int getFaces() {
        return faces;
    }

    public int getMinValue() {
        return minValue;
    }

    public int getMaxValue() {
        return maxValue;
    }
}
