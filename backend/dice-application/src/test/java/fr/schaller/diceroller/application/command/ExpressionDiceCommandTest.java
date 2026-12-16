package fr.schaller.diceroller.application.command;

import fr.schaller.diceroller.domain.DiceType;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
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

    @Test
    void shouldProtectGroupsFromConstructorListModification() {
        DiceGroupCommand group = new DiceGroupCommand(DiceType.D6, 3, 2);
        List<DiceGroupCommand> groups = new ArrayList<>(List.of(group));
        ExpressionDiceCommand command = new ExpressionDiceCommand(groups);

        groups.clear();

        Assertions.assertEquals(List.of(group), command.groups());
    }

    @Test
    void shouldRejectAccessorListModification() {
        DiceGroupCommand group = new DiceGroupCommand(DiceType.D6, 3, 2);
        ExpressionDiceCommand command =
                new ExpressionDiceCommand(new ArrayList<>(List.of(group)));

        Assertions.assertThrows(UnsupportedOperationException.class,
                () -> command.groups().clear());
        Assertions.assertEquals(List.of(group), command.groups());
    }
}
