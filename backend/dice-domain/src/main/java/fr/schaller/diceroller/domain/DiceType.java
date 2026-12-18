package fr.schaller.diceroller.domain;

import java.util.Arrays;

public enum DiceType {
    D4(4), D6(6), D8(8), D10(10), D12(12), D20(20), D100(100);

    private final int faces;

    DiceType(int faces) {
        this.faces = faces;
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
}
