package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;


import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.assertThrows;

public class DiceGroupResultTest {
    @Test
    void verifyEquality() {
        DiceGroupResult result1 = new DiceGroupResult(new int []{1,2,3},0,DiceType.D6);
        DiceGroupResult result2 = new DiceGroupResult(new int[]{1,2,3},0,DiceType.D6);
        Assertions.assertEquals(result1, result2);
    }


    @Test
    void shouldRejectNullArray() {
        assertThrows(
                NullPointerException.class,
                () -> new DiceGroupResult(null,0,DiceType.D6)
        );
    }

    @Test
        void shouldRejectNegativeResults() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceGroupResult(new int[]{ 1,-2,3},0,DiceType.D6)
        );
    }

    @Test
    void shouldAcceptZeroResultsForD10() {
        DiceGroupResult result1 = new DiceGroupResult(new int []{1,0,3},0,DiceType.D10);
        DiceGroupResult result2 = new DiceGroupResult(new int[]{1,0,3},0,DiceType.D10);
        Assertions.assertEquals(result1, result2);
    }

    @Test
    void shouldAcceptZeroResultsForD100() {
        DiceGroupResult result1 = new DiceGroupResult(new int []{1,0,3},0,DiceType.D100);
        DiceGroupResult result2 = new DiceGroupResult(new int[]{1,0,3},0,DiceType.D100);
        Assertions.assertEquals(result1, result2);
    }

@Test
void shouldRejectZeroResults() {
    assertThrows(
            IllegalArgumentException.class,
            () -> new DiceGroupResult(new int[]{ 2,0,3},0,DiceType.D6)
    );
}

    @Test
    void shouldRejectEmptyArray() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceGroupResult(new int[]{},0,DiceType.D6)
        );
    }

    @Test
    void shouldNotBeEqualWhenOccurrencesAreDifferent() {
        DiceGroupResult result1 = new DiceGroupResult(new int[]{1, 1, 2},0,DiceType.D6);
        DiceGroupResult result2 = new DiceGroupResult(new int[]{1, 2, 2},0,DiceType.D6);

        Assertions.assertNotEquals(result1, result2);
    }

    @Test
    void shouldBeEqualRegardlessOfResultsOrder() {
        DiceGroupResult result1 = new DiceGroupResult(new int[]{1, 2, 3},0,DiceType.D6);
        DiceGroupResult result2 = new DiceGroupResult(new int[]{3, 2, 1},0,DiceType.D6);

        Assertions.assertEquals(result1, result2);
    }

    @Test
    void shouldCalculateSumOfResults() {
        DiceGroupResult result = new DiceGroupResult(new int[]{3, 2, 5},0,DiceType.D6);

        Assertions.assertEquals(10, result.sum());
    }

    @Test
    void shouldNotBeEqualWhenOnlySumIsIdentical() {
        DiceGroupResult result1 = new DiceGroupResult(new int[]{1, 2, 3},0,DiceType.D6);
        DiceGroupResult result2 = new DiceGroupResult(new int[]{2, 2, 2},0,DiceType.D6);

        Assertions.assertNotEquals(result1, result2);
    }

    @Test
    void shouldHaveSameHashCodeRegardlessOfResultsOrder() {
        DiceGroupResult result1 = new DiceGroupResult(new int[]{1, 2, 3},3,DiceType.D6);
        DiceGroupResult result2 = new DiceGroupResult(new int[]{3, 2, 1},3,DiceType.D6);

        Assertions.assertEquals(result1.hashCode(), result2.hashCode());
    }

    @Test
    void shouldProtectResultsFromConstructorArrayModification() {
        int[] values = {1, 2, 3};
        DiceGroupResult result = new DiceGroupResult(values,0,DiceType.D6);

        values[0] = 6;

        Assertions.assertArrayEquals(
                new int[]{1, 2, 3}, result.results());
    }

    @Test
    void shouldNotBeEqualWhenDiceTypeAreDifferent(){
        DiceGroupResult result1 = new DiceGroupResult(new int[]{1, 2, 3}, 2,DiceType.D6);
        DiceGroupResult result2 = new DiceGroupResult(new int[]{1, 2, 3}, 2,DiceType.D8);

        Assertions.assertNotEquals(result1, result2);
    }
    @Test
    void shouldProtectResultsFromAccessorArrayModification() {
        DiceGroupResult result = new DiceGroupResult(new int[]{1, 2, 3},0,DiceType.D6);

        result.results()[0] = 6;

        Assertions.assertArrayEquals(
                new int[]{1, 2, 3}, result.results());
    }

    @Test
    void shouldNotBeEqualWhenModifiersAreDifferent() {
        DiceGroupResult result1 = new DiceGroupResult(new int[]{1, 2, 3}, 2,DiceType.D6);
        DiceGroupResult result2 = new DiceGroupResult(new int[]{1, 2, 3}, -2,DiceType.D6);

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
        DiceGroupResult result = new DiceGroupResult(new int[]{3, 2, 5}, modifier,DiceType.D6);

        Assertions.assertEquals(10, result.sum());
        Assertions.assertEquals(expectedTotal, result.total());
    }

    @ParameterizedTest
    @CsvSource({
            "5, D4",
            "7, D6",
            "9, D8",
            "10, D10",
            "13, D12",
            "21, D20",
            "100, D100"
    })
    void shouldRejectResultsGreaterThanMaxValue(int result, DiceType diceType ) {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceGroupResult(
                        new int[]{1, result, 2},
                        0,
                        diceType
                )
        );
    }

    @Test
    void shouldRejectNullDiceType() {
        assertThrows(
                NullPointerException.class,
                () -> new DiceGroupResult(
                        new int[]{1, 2, 3},
                        0,
                        null
                )
        );
    }

    @ParameterizedTest
    @EnumSource(DiceType.class)
    void shouldAcceptBoundaryValues(DiceType type) {
        int[] values = {1, type.getMaxValue()};

        DiceGroupResult result =
                new DiceGroupResult(values, 0, type);

        Assertions.assertArrayEquals(
                values,
                result.results()
        );
    }

    @Test
    void shouldCalculateTotalBeyondIntegerMaxValue() {
        DiceGroupResult result = new DiceGroupResult(
                new int[]{6},
                Integer.MAX_VALUE,
                DiceType.D6
        );

        Assertions.assertEquals(
                2_147_483_653L,
                result.total()
        );
    }

    @ParameterizedTest
    @ValueSource(ints = {101, 1000})
    void shouldRejectExcessiveQuantity(int quantity) {
        int[] results = new int[quantity];
        Arrays.fill(results, 2);

        assertThrows(IllegalArgumentException.class,
                () -> new DiceGroupResult(results, 0, DiceType.D6));
    }

    @ParameterizedTest
    @ValueSource(ints = {1, 100})
    void shouldAcceptBoundaryResultCounts(int quantity) {
        int[] results = new int[quantity];
        Arrays.fill(results, 2);
        DiceGroupResult result = new DiceGroupResult(results, 0, DiceType.D6);
        Assertions.assertEquals(quantity, result.results().length);
    }
}
