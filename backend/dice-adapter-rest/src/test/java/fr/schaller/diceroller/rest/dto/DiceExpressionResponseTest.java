package fr.schaller.diceroller.rest.dto;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;

class DiceExpressionResponseTest {
    @Test
    void shouldDescribeDiceExpressionResult() {
        DiceGroupResponse group1 = new DiceGroupResponse(
                6, List.of(5, 3, 2), 2, 12L
        );

        DiceGroupResponse group2 = new DiceGroupResponse(
                8, List.of(7, 4), -1, 10L
        );

        DiceExpressionResponse response =
                new DiceExpressionResponse(
                        List.of(group1, group2), 22L
                );

        Assertions.assertEquals(
                List.of(group1, group2),
                response.groups()
        );
        Assertions.assertEquals(22L, response.total());
    }
}
