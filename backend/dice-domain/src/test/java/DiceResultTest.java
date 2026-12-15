
import fr.schaller.diceroller.domain.DiceResult;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertThrows;

public class DiceResultTest {
    @Test
    void verifyEquality() {
        DiceResult result1 = new DiceResult(new int []{1,2,3});
        DiceResult result2 = new DiceResult(new int[]{1,2,3});
        Assertions.assertEquals(result1, result2);
    }


    @Test
    void shouldRejectNullArray() {
        assertThrows(
                NullPointerException.class,
                () -> new DiceResult(null)
        );
    }

    @Test
        void shouldRejectNegativeResults() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceResult(new int[]{ 1,-2,3})
        );
    }

@Test
void shouldRejectZeroResults() {
    assertThrows(
            IllegalArgumentException.class,
            () -> new DiceResult(new int[]{ 2,0,3})
    );
}

    @Test
    void shouldRejectEmptyArray() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceResult(new int[]{})
        );
    }

    @Test
    void shouldNotBeEqualWhenOccurrencesAreDifferent() {
        DiceResult result1 = new DiceResult(new int[]{1, 1, 2});
        DiceResult result2 = new DiceResult(new int[]{1, 2, 2});

        Assertions.assertNotEquals(result1, result2);
    }

    @Test
    void shouldBeEqualRegardlessOfResultsOrder() {
        DiceResult result1 = new DiceResult(new int[]{1, 2, 3});
        DiceResult result2 = new DiceResult(new int[]{3, 2, 1});

        Assertions.assertEquals(result1, result2);
    }

    @Test
    void shouldCalculateSumOfResults() {
        DiceResult result = new DiceResult(new int[]{3, 2, 5});

        Assertions.assertEquals(10, result.sum());
    }

    @Test
    void shouldNotBeEqualWhenOnlySumIsIdentical() {
        DiceResult result1 = new DiceResult(new int[]{1, 2, 3});
        DiceResult result2 = new DiceResult(new int[]{2, 2, 2});

        Assertions.assertNotEquals(result1, result2);
    }

    @Test
    void shouldHaveSameHashCodeRegardlessOfResultsOrder() {
        DiceResult result1 = new DiceResult(new int[]{1, 2, 3});
        DiceResult result2 = new DiceResult(new int[]{3, 2, 1});

        Assertions.assertEquals(result1.hashCode(), result2.hashCode());
    }

    @Test
    void shouldProtectResultsFromConstructorArrayModification() {
        int[] values = {1, 2, 3};
        DiceResult result = new DiceResult(values);

        values[0] = 6;

        Assertions.assertArrayEquals(
                new int[]{1, 2, 3}, result.results());
    }

    @Test
    void shouldProtectResultsFromAccessorArrayModification() {
        DiceResult result = new DiceResult(new int[]{1, 2, 3});

        result.results()[0] = 6;

        Assertions.assertArrayEquals(
                new int[]{1, 2, 3}, result.results());
    }
}
