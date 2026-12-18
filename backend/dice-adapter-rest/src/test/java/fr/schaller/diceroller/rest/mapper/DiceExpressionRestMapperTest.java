package fr.schaller.diceroller.rest.mapper;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.domain.DiceType;
import fr.schaller.diceroller.rest.dto.DiceExpressionRequest;
import fr.schaller.diceroller.rest.dto.DiceGroupRequest;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;

class DiceExpressionRestMapperTest {
    @Test
    void shouldMapSingleDiceGroupToCommand() {
        DiceExpressionRestMapper mapper = new DiceExpressionRestMapper();

        DiceExpressionRequest request = new DiceExpressionRequest(
                List.of(new DiceGroupRequest(6, 3, 2))
        );

        DiceExpressionCommand expected = new DiceExpressionCommand(
                List.of(new DiceGroupCommand(DiceType.D6, 3, 2))
        );

        DiceExpressionCommand result = mapper.toCommand(request);

        Assertions.assertEquals(expected, result);
    }

    @Test
    void shouldMapMultipleDiceGroupsToCommand() {
        DiceExpressionRestMapper mapper = new DiceExpressionRestMapper();

        DiceExpressionRequest request = new DiceExpressionRequest(
                List.of(new DiceGroupRequest(6, 3, 2),
                        new DiceGroupRequest(8, 2, -2))
        );

        DiceExpressionCommand expected = new DiceExpressionCommand(
                List.of(new DiceGroupCommand(DiceType.D6, 3, 2),
                        new DiceGroupCommand(DiceType.D8, 2, -2))
        );

        DiceExpressionCommand result = mapper.toCommand(request);

        Assertions.assertEquals(expected, result);
    }
    @Test
    void shouldRejectUnsupportedDiceFaces() {
        DiceExpressionRestMapper mapper = new DiceExpressionRestMapper();
        DiceExpressionRequest request = new DiceExpressionRequest(
                List.of(new DiceGroupRequest(7, 3, 2))
        );

        Assertions.assertThrows(IllegalArgumentException.class,
                () -> mapper.toCommand(request));
    }

    @Test
    void shouldRejectNullRequest() {
        DiceExpressionRestMapper mapper = new DiceExpressionRestMapper();

        Assertions.assertThrows(NullPointerException.class,
                () -> mapper.toCommand(null));
    }
}
