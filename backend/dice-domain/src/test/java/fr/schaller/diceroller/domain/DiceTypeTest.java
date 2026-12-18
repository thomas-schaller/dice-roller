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
}
