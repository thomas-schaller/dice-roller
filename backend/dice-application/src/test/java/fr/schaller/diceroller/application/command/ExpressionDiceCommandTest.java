package fr.schaller.diceroller.application.command;

import fr.schaller.diceroller.domain.DiceType;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;

class ExpressionDiceCommandTest {
    @Test
    void shouldDescribeDiceExpression() {
        DiceGroupCommand group1 =
                new DiceGroupCommand(DiceType.D6, 3, 2);

        DiceGroupCommand group2 =
                new DiceGroupCommand(DiceType.D8, 2, -1);

        ExpressionDiceCommand command =
                new ExpressionDiceCommand(List.of(group1, group2));

        Assertions.assertEquals(List.of(group1, group2), command.groups());
    }
}
