package fr.schaller.diceroller.bootstrap.configuration;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.application.service.DiceExpressionService;
import fr.schaller.diceroller.domain.DiceType;
import fr.schaller.diceroller.rest.mapper.DiceExpressionRestMapper;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Random;
import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DiceConfigurationTest {

    private final DiceConfiguration configuration = new DiceConfiguration();

    @Test
    void shouldProvideRandomGenerator() {
        assertInstanceOf(Random.class, configuration.randomGenerator());
    }

    @Test
    void shouldProvideDiceExpressionUseCase() {
        assertInstanceOf(DiceExpressionService.class,
                configuration.diceExpressionUseCase(mock(RandomGenerator.class)));
    }

    @Test
    void shouldProvideDiceExpressionRestMapper() {
        assertInstanceOf(DiceExpressionRestMapper.class,
                configuration.diceExpressionRestMapper());
    }

    @Test
    void shouldUseInjectedRandomGenerator() {
        RandomGenerator generator = mock(RandomGenerator.class);
        when(generator.nextInt(1, 7)).thenReturn(3, 5);
        var useCase = configuration.diceExpressionUseCase(generator);
        var command = new DiceExpressionCommand(
                List.of(new DiceGroupCommand(DiceType.D6, 2, 1)));

        var result = useCase.roll(command);

        assertEquals(9L, result.total());
        assertArrayEquals(new int[]{3, 5}, result.results().get(0).results());
        verify(generator, times(2)).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }
}
