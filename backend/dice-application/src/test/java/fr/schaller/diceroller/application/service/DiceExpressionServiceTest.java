package fr.schaller.diceroller.application.service;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.domain.DiceExpressionResult;
import fr.schaller.diceroller.domain.DiceType;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;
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
        Assertions.assertArrayEquals(new int[]{7,4}, result.results().get(1).results());
        Assertions.assertEquals(22L, result.total());
        verify(generator,times(3)).nextInt(1, 7);
        verify(generator,times(2)).nextInt(1, 9);
    }
}
