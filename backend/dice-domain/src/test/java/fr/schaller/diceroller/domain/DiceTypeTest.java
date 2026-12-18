package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

class DiceTypeTest {

    @Test
    void facesEqualsDiceType()
    {
        Assertions.assertEquals(DiceType.D6,DiceType.fromFaces(6));
    }
}
