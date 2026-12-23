package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class DiceTypeTest {

    @ParameterizedTest
    @CsvSource({
            "D4,4",
            "D6,6",
            "D8,8",
            "D10,10",
            "D12,12",
            "D20,20",
            "D100,100"
    })
    void shouldFindAllDiceTypesFromFaces(DiceType diceType, int faces) {
        Assertions.assertEquals(diceType, DiceType.fromFaces(faces));
    }

    @ParameterizedTest
    @ValueSource(ints = {0, 1, -1, 3, 11, 21, 101})
    void shouldRejectUnsupportedFaces(int faces) {
        Assertions.assertThrows(IllegalArgumentException.class,
                () -> DiceType.fromFaces(faces));
    }

    @ParameterizedTest
    @CsvSource({
            "D4,1",
            "D6,1",
            "D8,1",
            "D10,0",
            "D12,1",
            "D20,1",
            "D100,0"
    })
    void shouldRespectMinValue(DiceType diceType,int minValue) {
        Assertions.assertEquals(minValue,diceType.getMinValue());
    }

    @ParameterizedTest
    @CsvSource({
            "D4,4",
            "D6,6",
            "D8,8",
            "D10,9",
            "D12,12",
            "D20,20",
            "D100,99"
    })
    void shouldRespectMaxValue(DiceType diceType,int maxValue) {
        Assertions.assertEquals(maxValue,diceType.getMaxValue());
    }
}
