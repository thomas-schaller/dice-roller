package fr.schaller.diceroller.domain;

import java.util.Arrays;

public enum DiceType {
    D4(4,1), D6(6,1), D8(8,1), D10(10,0), D12(12,1), D20(20,1), D100(100,0);

    private final int faces;
    private final int minValue;

    DiceType(int faces,int minValue) {
        this.faces = faces;
        this.minValue = minValue;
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
}
