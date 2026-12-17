package fr.schaller.diceroller.rest.dto;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;

public class DiceGroupResponseTest {
    @Test
    void shouldDescribeDiceGroupResult() {
        DiceGroupResponse response = new DiceGroupResponse(
                6,
                List.of(5, 3, 2),
                2,
                12L
        );

        Assertions.assertEquals(6, response.faces());
        Assertions.assertEquals(List.of(5, 3, 2), response.values());
        Assertions.assertEquals(2, response.modifier());
        Assertions.assertEquals(12L, response.total());
    }
}
