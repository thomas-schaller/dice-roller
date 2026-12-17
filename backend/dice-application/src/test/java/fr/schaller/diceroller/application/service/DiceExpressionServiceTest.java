package fr.schaller.diceroller.application.service;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.domain.DiceExpressionResult;
import fr.schaller.diceroller.domain.DiceType;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.List;
import java.util.Collections;
import java.util.random.RandomGenerator;

import static org.mockito.Mockito.*;

class DiceExpressionServiceTest {

    @Test
    void roll1D6() {
        RandomGenerator generator = mock(RandomGenerator.class);
        when(generator.nextInt(1, 7)).thenReturn(4);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);
        DiceExpressionCommand command = new DiceExpressionCommand(
                List.of(new DiceGroupCommand(DiceType.D6, 1, 0)));

        DiceExpressionResult result = useCase.roll(command);

        Assertions.assertEquals(DiceType.D6, result.results().get(0).type());
        Assertions.assertArrayEquals(new int[]{4}, result.results().get(0).results());
        Assertions.assertEquals(4L, result.total());
        verify(generator).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void roll1D12() {
        RandomGenerator generator = mock(RandomGenerator.class);
        when(generator.nextInt(1, 13)).thenReturn(9);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);
        DiceExpressionCommand command = new DiceExpressionCommand(
                List.of(new DiceGroupCommand(DiceType.D12, 1, 0)));

        DiceExpressionResult result = useCase.roll(command);

        Assertions.assertEquals(DiceType.D12, result.results().get(0).type());
        Assertions.assertArrayEquals(new int[]{9}, result.results().get(0).results());
        Assertions.assertEquals(9L, result.total());
        verify(generator).nextInt(1, 13);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldRejectNullRandomGenerator() {
        Assertions.assertThrows(NullPointerException.class,
                () -> new DiceExpressionService(null));
    }

    @Test
    void roll3D6(){
        RandomGenerator generator = mock(RandomGenerator.class);
        when(generator.nextInt(1, 7)).thenReturn(5,3,2);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);
        DiceExpressionCommand command = new DiceExpressionCommand(
                List.of(new DiceGroupCommand(DiceType.D6, 3, 0)));
        DiceExpressionResult result = useCase.roll(command);
        Assertions.assertEquals(DiceType.D6, result.results().get(0).type());
        Assertions.assertArrayEquals(new int[]{5,3,2}, result.results().get(0).results());
        Assertions.assertEquals(10L, result.total());
        verify(generator,times(3)).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void roll3D6WithPositiveModifier(){
        RandomGenerator generator = mock(RandomGenerator.class);
        when(generator.nextInt(1, 7)).thenReturn(5,3,2);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);
        DiceExpressionCommand command = new DiceExpressionCommand(
                List.of(new DiceGroupCommand(DiceType.D6, 3, 2)));
        DiceExpressionResult result = useCase.roll(command);
        Assertions.assertEquals(DiceType.D6, result.results().get(0).type());
        Assertions.assertArrayEquals(new int[]{5,3,2}, result.results().get(0).results());
        Assertions.assertEquals(12L, result.total());
        verify(generator,times(3)).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void roll3D6WithNegativeModifier(){
        RandomGenerator generator = mock(RandomGenerator.class);
        when(generator.nextInt(1, 7)).thenReturn(5,3,2);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);
        DiceExpressionCommand command = new DiceExpressionCommand(
                List.of(new DiceGroupCommand(DiceType.D6, 3, -2)));
        DiceExpressionResult result = useCase.roll(command);
        Assertions.assertEquals(DiceType.D6, result.results().get(0).type());
        Assertions.assertArrayEquals(new int[]{5,3,2}, result.results().get(0).results());
        Assertions.assertEquals(8L, result.total());
        verify(generator,times(3)).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void rollMultipleDiceGroups(){
        RandomGenerator generator = mock(RandomGenerator.class);
        when(generator.nextInt(1, 7)).thenReturn(5,3,2);
        when(generator.nextInt(1, 9)).thenReturn(7,4);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);
        DiceExpressionCommand command = new DiceExpressionCommand(
                List.of(new DiceGroupCommand(DiceType.D6, 3, 2),
                        new DiceGroupCommand(DiceType.D8, 2, -1)));
        DiceExpressionResult result = useCase.roll(command);
        Assertions.assertEquals(DiceType.D6, result.results().get(0).type());
        Assertions.assertArrayEquals(new int[]{5,3,2}, result.results().get(0).results());
        Assertions.assertEquals(2, result.results().size());
        Assertions.assertEquals(DiceType.D8, result.results().get(1).type());
        Assertions.assertEquals(2, result.results().get(0).modifier());
        Assertions.assertEquals(-1, result.results().get(1).modifier());
        Assertions.assertArrayEquals(new int[]{7,4}, result.results().get(1).results());
        Assertions.assertEquals(22L, result.total());
        verify(generator,times(3)).nextInt(1, 7);
        verify(generator,times(2)).nextInt(1, 9);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldRejectNullCommand() {
        RandomGenerator generator = mock(RandomGenerator.class);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);

        Assertions.assertThrows(NullPointerException.class, () -> useCase.roll(null));
        verifyNoInteractions(generator);
    }

    @Test
    void shouldRejectEmptyExpression() {
        RandomGenerator generator = mock(RandomGenerator.class);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);
        DiceExpressionCommand command = new DiceExpressionCommand(List.of());

        Assertions.assertThrows(IllegalArgumentException.class, () -> useCase.roll(command));
        verifyNoInteractions(generator);
    }

    @ParameterizedTest
    @ValueSource(ints = {-1, 0, 101, Integer.MAX_VALUE})
    void shouldRejectInvalidQuantity(int quantity) {
        RandomGenerator generator = mock(RandomGenerator.class);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);
        DiceExpressionCommand command = new DiceExpressionCommand(
                List.of(new DiceGroupCommand(DiceType.D6, quantity, 0)));

        Assertions.assertThrows(IllegalArgumentException.class, () -> useCase.roll(command));
        verifyNoInteractions(generator);
    }

    @Test
    void shouldRejectNullDiceType() {
        RandomGenerator generator = mock(RandomGenerator.class);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);
        DiceExpressionCommand command = new DiceExpressionCommand(
                List.of(new DiceGroupCommand(null, 1, 0)));

        Assertions.assertThrows(NullPointerException.class, () -> useCase.roll(command));
        verifyNoInteractions(generator);
    }

    @Test
    void shouldRejectTooManyDiceGroups() {
        RandomGenerator generator = mock(RandomGenerator.class);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);
        DiceExpressionCommand command = new DiceExpressionCommand(
                Collections.nCopies(21, new DiceGroupCommand(DiceType.D6, 1, 0)));

        Assertions.assertThrows(IllegalArgumentException.class, () -> useCase.roll(command));
        verifyNoInteractions(generator);
    }

    @Test
    void shouldNotRollWhenOneGroupIsInvalid() {
        RandomGenerator generator = mock(RandomGenerator.class);
        DiceExpressionUseCase useCase = new DiceExpressionService(generator);
        DiceExpressionCommand command = new DiceExpressionCommand(List.of(
                new DiceGroupCommand(DiceType.D6, 3, 2),
                new DiceGroupCommand(DiceType.D8, 0, -1)));

        Assertions.assertThrows(IllegalArgumentException.class, () -> useCase.roll(command));
        verifyNoInteractions(generator);
    }
}
