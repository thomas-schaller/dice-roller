package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import static org.junit.jupiter.api.Assertions.assertThrows;

public class DiceResultTest {
    @Test
    void verifyEquality() {
        DiceResult result1 = new DiceResult(new int []{1,2,3},0,DiceType.D6);
        DiceResult result2 = new DiceResult(new int[]{1,2,3},0,DiceType.D6);
        Assertions.assertEquals(result1, result2);
    }


    @Test
    void shouldRejectNullArray() {
        assertThrows(
                NullPointerException.class,
                () -> new DiceResult(null,0,DiceType.D6)
        );
    }

    @Test
        void shouldRejectNegativeResults() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceResult(new int[]{ 1,-2,3},0,DiceType.D6)
        );
    }

@Test
void shouldRejectZeroResults() {
    assertThrows(
            IllegalArgumentException.class,
            () -> new DiceResult(new int[]{ 2,0,3},0,DiceType.D6)
    );
}

    @Test
    void shouldRejectEmptyArray() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceResult(new int[]{},0,DiceType.D6)
        );
    }

    @Test
    void shouldNotBeEqualWhenOccurrencesAreDifferent() {
        DiceResult result1 = new DiceResult(new int[]{1, 1, 2},0,DiceType.D6);
        DiceResult result2 = new DiceResult(new int[]{1, 2, 2},0,DiceType.D6);

        Assertions.assertNotEquals(result1, result2);
    }

    @Test
    void shouldBeEqualRegardlessOfResultsOrder() {
        DiceResult result1 = new DiceResult(new int[]{1, 2, 3},0,DiceType.D6);
        DiceResult result2 = new DiceResult(new int[]{3, 2, 1},0,DiceType.D6);

        Assertions.assertEquals(result1, result2);
    }

    @Test
    void shouldCalculateSumOfResults() {
        DiceResult result = new DiceResult(new int[]{3, 2, 5},0,DiceType.D6);

        Assertions.assertEquals(10, result.sum());
    }

    @Test
    void shouldNotBeEqualWhenOnlySumIsIdentical() {
        DiceResult result1 = new DiceResult(new int[]{1, 2, 3},0,DiceType.D6);
        DiceResult result2 = new DiceResult(new int[]{2, 2, 2},0,DiceType.D6);

        Assertions.assertNotEquals(result1, result2);
    }

    @Test
    void shouldHaveSameHashCodeRegardlessOfResultsOrder() {
        DiceResult result1 = new DiceResult(new int[]{1, 2, 3},3,DiceType.D6);
        DiceResult result2 = new DiceResult(new int[]{3, 2, 1},3,DiceType.D6);

        Assertions.assertEquals(result1.hashCode(), result2.hashCode());
    }

    @Test
    void shouldProtectResultsFromConstructorArrayModification() {
        int[] values = {1, 2, 3};
        DiceResult result = new DiceResult(values,0,DiceType.D6);

        values[0] = 6;

        Assertions.assertArrayEquals(
                new int[]{1, 2, 3}, result.results());
    }

    @Test
    void shouldProtectResultsFromAccessorArrayModification() {
        DiceResult result = new DiceResult(new int[]{1, 2, 3},0,DiceType.D6);

        result.results()[0] = 6;

        Assertions.assertArrayEquals(
                new int[]{1, 2, 3}, result.results());
    }

    @Test
    void shouldNotBeEqualWhenModifiersAreDifferent() {
        DiceResult result1 = new DiceResult(new int[]{1, 2, 3}, 2,DiceType.D6);
        DiceResult result2 = new DiceResult(new int[]{1, 2, 3}, -2,DiceType.D6);

        Assertions.assertNotEquals(result1, result2);
    }

    @ParameterizedTest
    @CsvSource({
            "2, 12",
            "-5, 5",
            "0, 10",
            "-10, 0",
            "-12, -2"
    })
    void shouldCalculateTotalWithModifier(int modifier, int expectedTotal) {
        DiceResult result = new DiceResult(new int[]{3, 2, 5}, modifier,DiceType.D6);

        Assertions.assertEquals(10, result.sum());
        Assertions.assertEquals(expectedTotal, result.total());
    }
}
