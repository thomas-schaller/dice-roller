package fr.schaller.diceroller.application.command;

import fr.schaller.diceroller.domain.DiceType;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;

class DiceGroupCommandTest {
    @Test
    void shouldDescribeDiceGroup() {
        DiceGroupCommand command =
                new DiceGroupCommand(DiceType.D6, 3, 2);

        Assertions.assertEquals(DiceType.D6, command.type());
        Assertions.assertEquals(3, command.quantity());
        Assertions.assertEquals(2, command.modifier());
    }

}
