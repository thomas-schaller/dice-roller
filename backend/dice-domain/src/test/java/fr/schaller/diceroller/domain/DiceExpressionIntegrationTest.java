package fr.schaller.diceroller.domain;


import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DiceExpressionIntegrationTest {

    @Test
    void shouldRollCompleteExpression() {
        RandomGenerator generator = mock(RandomGenerator.class);

        when(generator.nextInt(1, 7)).thenReturn(3, 2, 5);
        when(generator.nextInt(1, 9)).thenReturn(7, 4);

        Dice d6 = new Dice(generator, DiceType.D6);
        Dice d8 = new Dice(generator, DiceType.D8);

        DiceGroup group1 = new DiceGroup(d6, 3, 2);
        DiceGroup group2 = new DiceGroup(d8, 2, -1);

        DiceExpression expression =
                new DiceExpression(List.of(group1, group2));

        DiceExpressionResult result = expression.roll();

        assertEquals(2, result.results().size());

        DiceGroupResult result1 = result.results().get(0);
        DiceGroupResult result2 = result.results().get(1);

        assertArrayEquals(new int[]{3, 2, 5}, result1.results());
        assertEquals(DiceType.D6, result1.type());
        assertEquals(2, result1.modifier());
        assertEquals(10L, result1.sum());
        assertEquals(12L, result1.total());

        assertArrayEquals(new int[]{7, 4}, result2.results());
        assertEquals(DiceType.D8, result2.type());
        assertEquals(-1, result2.modifier());
        assertEquals(11L, result2.sum());
        assertEquals(10L, result2.total());

        assertEquals(22L, result.total());

        verify(generator, times(3)).nextInt(1, 7);
        verify(generator, times(2)).nextInt(1, 9);
        verifyNoMoreInteractions(generator);
    }
}
