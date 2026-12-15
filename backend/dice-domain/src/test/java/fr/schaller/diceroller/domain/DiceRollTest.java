package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.mockito.Mockito.*;

public class DiceRollTest {
    @Test
    void shouldRollMultipleDiceGroups() {
        DiceGroup group1 = mock(DiceGroup.class);
        DiceGroup group2 = mock(DiceGroup.class);

        DiceResult result1 = new DiceResult(
                new int[]{3, 2, 5}, 2);

        DiceResult result2 = new DiceResult(
                new int[]{7, 4}, -1);

        when(group1.roll()).thenReturn(result1);
        when(group2.roll()).thenReturn(result2);

        DiceRoll diceRoll = new DiceRoll(
                List.of(group1, group2));

        DiceRollResult result = diceRoll.roll();

        Assertions.assertEquals(
                List.of(result1, result2),
                result.results());

        Assertions.assertEquals(22, result.total());

        verify(group1, times(1)).roll();
        verify(group2, times(1)).roll();
    }
}
