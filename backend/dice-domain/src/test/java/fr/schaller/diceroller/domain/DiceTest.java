package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

public class DiceTest {

    @ParameterizedTest
    @CsvSource({
            "D4,   5,   3",
            "D6,   7,   4",
            "D8,   9,   5",
            "D10,  11,  7",
            "D12,  13,  9",
            "D20,  21,  17",
            "D100, 101, 82"
    })
    void shouldRoll(DiceType diceType, int maxValue, int expectedValue ) {
        // Given
        RandomGenerator randomGenerator = mock(RandomGenerator.class);
        when(randomGenerator.nextInt(1, maxValue)).thenReturn(expectedValue);

        Dice dice = new Dice(randomGenerator,diceType);

        // When
        int result = dice.roll();

        // Then
        assertEquals(expectedValue, result);
        verify(randomGenerator).nextInt(1, maxValue);
        assertEquals(diceType,dice.getDiceType());
    }

    @Test
    void shouldRejectNullRandomGenerator() {
        assertThrows(
                NullPointerException.class,
                () -> new Dice(null, DiceType.D6)
        );
    }

    @Test
    void shouldRejectNullDiceType() {
        assertThrows(
                NullPointerException.class,
                () -> new Dice( mock(RandomGenerator.class) , null)
        );
    }

}
