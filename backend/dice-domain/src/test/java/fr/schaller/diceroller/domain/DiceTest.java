package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

public class DiceTest {

    @ParameterizedTest
    @CsvSource({
            "D4,  1, 5,   3",
            "D6,  1, 7,   4",
            "D8, 1,  9,   5",
            "D10, 0, 10,  7",
            "D12, 1, 13,  9",
            "D20, 1, 21,  17",
            "D100,0, 100, 82"
    })
    void shouldRoll(DiceType diceType, int minValue,int exclusiveUpperBound, int expectedValue ) {
        // Given
        RandomGenerator randomGenerator = mock(RandomGenerator.class);
        when(randomGenerator.nextInt(minValue, exclusiveUpperBound)).thenReturn(expectedValue);

        Dice dice = new Dice(randomGenerator,diceType);

        // When
        int result = dice.roll();

        // Then
        assertEquals(expectedValue, result);
        verify(randomGenerator).nextInt(minValue, exclusiveUpperBound);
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


    @Test
    void shouldBeEqualWhenDiceTypesAreIdentical() {
        RandomGenerator generator = mock(RandomGenerator.class);
        assertEquals(new Dice(generator, DiceType.D6), new Dice(generator, DiceType.D6));
    }

    @Test
    void shouldNotBeEqualWhenDiceTypesAreDifferent() {
        RandomGenerator generator = mock(RandomGenerator.class);
        assertNotEquals(
                new Dice(generator, DiceType.D6), new Dice(generator, DiceType.D8));
    }

    @Test
    void shouldBeEqualRegardlessOfRandomGenerator() {
        assertEquals(new Dice(mock(RandomGenerator.class), DiceType.D6),
                new Dice(mock(RandomGenerator.class), DiceType.D6));
    }

    @Test
    void shouldHaveSameHashCodeWhenDiceTypesAreIdentical() {
        Dice first = new Dice(mock(RandomGenerator.class), DiceType.D6);
        Dice second = new Dice(mock(RandomGenerator.class), DiceType.D6);
        assertEquals(first.hashCode(), second.hashCode());
    }
}
