package fr.schaller.diceroller.application.command;

import fr.schaller.diceroller.domain.DiceType;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class DiceExpressionCommandTest {
    @Test
    void shouldDescribeDiceExpression() {
        DiceGroupCommand group1 =
                new DiceGroupCommand(DiceType.D6, 3, 2);

        DiceGroupCommand group2 =
                new DiceGroupCommand(DiceType.D8, 2, -1);

        DiceExpressionCommand command =
                new DiceExpressionCommand(List.of(group1, group2));

        Assertions.assertEquals(List.of(group1, group2), command.groups());
    }

    @Test
    void shouldProtectGroupsFromConstructorListModification() {
        DiceGroupCommand group = new DiceGroupCommand(DiceType.D6, 3, 2);
        List<DiceGroupCommand> groups = new ArrayList<>(List.of(group));
        DiceExpressionCommand command = new DiceExpressionCommand(groups);

        groups.clear();

        Assertions.assertEquals(List.of(group), command.groups());
    }

    @Test
    void shouldRejectAccessorListModification() {
        DiceGroupCommand group = new DiceGroupCommand(DiceType.D6, 3, 2);
        DiceExpressionCommand command =
                new DiceExpressionCommand(new ArrayList<>(List.of(group)));

        Assertions.assertThrows(UnsupportedOperationException.class,
                () -> command.groups().clear());
        Assertions.assertEquals(List.of(group), command.groups());
    }

    @Test
    void shouldRejectNullGroups() {
        Assertions.assertThrows(NullPointerException.class,
                () -> new DiceExpressionCommand(null));
    }

    @Test
    void shouldRejectNullGroup() {
        DiceGroupCommand group = new DiceGroupCommand(DiceType.D6, 1, 0);
        Assertions.assertThrows(NullPointerException.class,
                () -> new DiceExpressionCommand(Arrays.asList(group, null)));
    }
}
