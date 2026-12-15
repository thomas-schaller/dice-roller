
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
                () -> new DiceResult(new int[]{ -1,-2,3})
        );
    }

@Test
void shouldRejectZeroResults() {
    assertThrows(
            IllegalArgumentException.class,
            () -> new DiceResult(new int[]{ 0,2,3})
    );
}
}
