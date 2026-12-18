package fr.schaller.diceroller.rest.controller;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.domain.DiceExpressionResult;
import fr.schaller.diceroller.domain.DiceGroupResult;
import fr.schaller.diceroller.domain.DiceType;
import fr.schaller.diceroller.rest.dto.DiceExpressionRequest;
import fr.schaller.diceroller.rest.dto.DiceExpressionResponse;
import fr.schaller.diceroller.rest.dto.DiceGroupRequest;
import fr.schaller.diceroller.rest.dto.DiceGroupResponse;
import fr.schaller.diceroller.rest.mapper.DiceExpressionRestMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DiceExpressionControllerTest {

    private DiceExpressionUseCase useCase;
    private DiceExpressionRestMapper mapper;
    private DiceExpressionController controller;

    @BeforeEach
    void setUp() {
        useCase = mock(DiceExpressionUseCase.class);
        mapper = new DiceExpressionRestMapper();
        controller = new DiceExpressionController(useCase, mapper);
    }

    @Test
    void shouldRollDiceExpression() {
        var request = new DiceExpressionRequest(List.of(new DiceGroupRequest(6, 3, 2)));
        var command = new DiceExpressionCommand(List.of(new DiceGroupCommand(DiceType.D6, 3, 2)));
        var result = new DiceExpressionResult(List.of(new DiceGroupResult(new int[]{5, 3, 2}, 2, DiceType.D6)));
        when(useCase.roll(command)).thenReturn(result);

        var expected = new DiceExpressionResponse(
                List.of(new DiceGroupResponse(6, List.of(5, 3, 2), 2, 12L)), 12L);

        assertEquals(expected, controller.roll(request));
        verify(useCase).roll(command);
        verifyNoMoreInteractions(useCase);
    }

    @Test
    void shouldRollExpressionWithMultipleGroups() {
        var request = new DiceExpressionRequest(List.of(
                new DiceGroupRequest(6, 3, 2), new DiceGroupRequest(8, 2, -1)));
        var command = new DiceExpressionCommand(List.of(
                new DiceGroupCommand(DiceType.D6, 3, 2), new DiceGroupCommand(DiceType.D8, 2, -1)));
        when(useCase.roll(command)).thenReturn(new DiceExpressionResult(List.of(
                new DiceGroupResult(new int[]{3, 2, 5}, 2, DiceType.D6),
                new DiceGroupResult(new int[]{7, 4}, -1, DiceType.D8))));

        var expected = new DiceExpressionResponse(List.of(
                new DiceGroupResponse(6, List.of(3, 2, 5), 2, 12L),
                new DiceGroupResponse(8, List.of(7, 4), -1, 10L)), 22L);

        assertEquals(expected, controller.roll(request));
        verify(useCase).roll(command);
        verifyNoMoreInteractions(useCase);
    }

    @Test
    void shouldNotInvokeUseCaseWhenMappingFails() {
        var request = new DiceExpressionRequest(List.of(new DiceGroupRequest(7, 1, 0)));

        assertThrows(IllegalArgumentException.class, () -> controller.roll(request));
        verifyNoInteractions(useCase);
    }

    @Test
    void shouldPropagateUseCaseException() {
        var request = new DiceExpressionRequest(List.of(new DiceGroupRequest(6, 0, 0)));
        var command = new DiceExpressionCommand(List.of(new DiceGroupCommand(DiceType.D6, 0, 0)));
        var failure = new IllegalArgumentException("Invalid quantity");
        when(useCase.roll(command)).thenThrow(failure);

        assertSame(failure, assertThrows(IllegalArgumentException.class, () -> controller.roll(request)));
        verify(useCase).roll(command);
        verifyNoMoreInteractions(useCase);
    }

    @Test
    void shouldRejectNullRequest() {
        assertThrows(NullPointerException.class, () -> controller.roll(null));
        verifyNoInteractions(useCase);
    }

    @Test
    void shouldRejectNullUseCase() {
        assertThrows(NullPointerException.class, () -> new DiceExpressionController(null, mapper));
    }

    @Test
    void shouldRejectNullMapper() {
        assertThrows(NullPointerException.class, () -> new DiceExpressionController(useCase, null));
    }
}
