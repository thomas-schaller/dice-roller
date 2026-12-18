package fr.schaller.diceroller.rest.dto;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

class DiceGroupRequestTest {

    @Test
    void shouldDescribeDiceGroup() {
        DiceGroupRequest request = new DiceGroupRequest(6, 3, 2);

        Assertions.assertEquals(6, request.faces());
        Assertions.assertEquals(3, request.quantity());
        Assertions.assertEquals(2, request.modifier());
    }

    @Test
    void shouldDefaultNullModifierToZero() {
        DiceGroupRequest request =
                new DiceGroupRequest(6, 3, null);

        Assertions.assertEquals(0, request.modifier());
    }
}
