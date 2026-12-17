package fr.schaller.diceroller.rest.dto;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;

public class DiceExpressionRequestTest {

    @Test
    void shouldDescribeDiceExpression() {
        DiceGroupRequest group1 = new DiceGroupRequest(6, 3, 2);
        DiceGroupRequest group2 = new DiceGroupRequest(8, 2, -1);

        DiceExpressionRequest request =
                new DiceExpressionRequest(List.of(group1, group2));

        Assertions.assertEquals(
                List.of(group1, group2),
                request.groups()
        );
    }
}
