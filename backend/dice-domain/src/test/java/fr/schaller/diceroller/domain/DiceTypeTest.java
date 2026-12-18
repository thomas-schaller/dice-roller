package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class DiceTypeTest {

    @ParameterizedTest
    @CsvSource({
    "D6,6",
    "D8,8",
    "D10,10",
    "D12,12",
    "D20,20",
    "D100,100"
    })
    void shouldFindAllDiceTypesFromFaces(DiceType diceType, int faces)
    {
        Assertions.assertEquals(diceType,DiceType.fromFaces(faces));
    }
    @ParameterizedTest
    @CsvSource({
            "0",
            "1",
            "-1",
            "3",
            "11",
            "21"
    })
    void shouldRejectUnsupportedFaces()
    {
        Assertions.assertThrows(IllegalArgumentException.class,()-> DiceType.fromFaces(1));
    }
}
