package fr.schaller.diceroller.domain;

public enum DiceType {
    D4(4),D6(6),D8(8),D10(10),D12(12),D20(20),D100(100);
    private final int faces;
    DiceType(int faces)
    {
        this.faces=faces;
    }

    public static DiceType fromFaces(int faces) {
        switch (faces) {
            case 4:
                return DiceType.D4;
            case 6:
                return DiceType.D6;
            case 8:
                return DiceType.D8;
            case 10:
                return DiceType.D10;
            case 12:
                return DiceType.D12;
            case 20:
                return DiceType.D20;
            case 100:
                return DiceType.D100;
            default:
                throw new IllegalArgumentException("DiceType can only have 4,6,8,10,12,20 or 100 faces");
        }
    }


    public int getFaces() {
        return faces;
    }
}
