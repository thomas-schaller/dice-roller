package fr.schaller.diceroller.rest.mapper;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.domain.DiceExpressionResult;
import fr.schaller.diceroller.domain.DiceGroupResult;
import fr.schaller.diceroller.domain.DiceType;
import fr.schaller.diceroller.rest.dto.DiceExpressionRequest;
import fr.schaller.diceroller.rest.dto.DiceExpressionResponse;
import fr.schaller.diceroller.rest.dto.DiceGroupRequest;
import fr.schaller.diceroller.rest.dto.DiceGroupResponse;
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

    @Test
    void shouldMapSingleDiceGroupResultToResponse() {
        DiceExpressionRestMapper mapper =
                new DiceExpressionRestMapper();

        DiceGroupResult group = new DiceGroupResult(
                new int[]{5, 3, 2},
                2,
                DiceType.D6
        );

        DiceExpressionResult result =
                new DiceExpressionResult(List.of(group));

        DiceExpressionResponse expected =
                new DiceExpressionResponse(
                        List.of(new DiceGroupResponse(
                                6, List.of(5, 3, 2), 2, 12L
                        )),
                        12L
                );

        Assertions.assertEquals(expected, mapper.toResponse(result));
    }

    @Test
    void shouldMapMultipleDiceGroupResultsToResponse(){
        DiceExpressionRestMapper mapper =
                new DiceExpressionRestMapper();

        DiceGroupResult group1 = new DiceGroupResult(
                new int[]{5, 3, 2},
                2,
                DiceType.D6
        );
        DiceGroupResult group2 = new DiceGroupResult(
                new int[]{8,  2},
                -2,
                DiceType.D8
        );
        DiceExpressionResult result =
                new DiceExpressionResult(List.of(group1,group2));

        DiceExpressionResponse expected =
                new DiceExpressionResponse(
                        List.of(new DiceGroupResponse(
                                6, List.of(5, 3, 2), 2, 12L
                        ),
                                new DiceGroupResponse(
                                        8, List.of(8, 2), -2, 8L
                                )                                ),
                        20L
                );

        Assertions.assertEquals(expected, mapper.toResponse(result));
    }

    @Test
    void shouldPreserveDiceValuesOrder()
    {
        DiceExpressionRestMapper mapper =
                new DiceExpressionRestMapper();

        DiceGroupResult group = new DiceGroupResult(
                new int[]{5, 3, 2},
                2,
                DiceType.D6
        );

        DiceExpressionResult result =
                new DiceExpressionResult(List.of(group));

        DiceExpressionResponse expected =
                new DiceExpressionResponse(
                        List.of(new DiceGroupResponse(
                                6, List.of(5, 3, 2), 2, 12L
                        )),
                        12L
                );
        Assertions.assertEquals(expected, mapper.toResponse(result));
        Assertions.assertEquals( List.of(5, 3, 2),mapper.toResponse(result).groups().getFirst().values());
    }
}
