import fr.schaller.diceroller.DiceType;
import fr.schaller.diceroller.domain.Dice;
import fr.schaller.diceroller.domain.DiceGroup;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;
import static org.mockito.Mockito.times;

public class DiceGroupTest {

    @Test
    void shouldRoll3D6()
    {
        RandomGenerator randomGenerator = mock(RandomGenerator.class);
        when(randomGenerator.nextInt(1, 7)).thenReturn(2,5,3);

        Dice dice = new Dice(randomGenerator, DiceType.D6);
        DiceGroup diceGroup = new DiceGroup(dice, 3);
        int result = diceGroup.roll();
        assertEquals(10, result);
        verify(randomGenerator,times(3)).nextInt(1, 7);
    }

    @Test
    void shouldRejectNullDice() {
        assertThrows(
                NullPointerException.class,
                () -> new DiceGroup(null, 3)
        );
    }

    @ParameterizedTest
    @ValueSource(ints = {0, -1, -3})
    void shouldRejectInvalidQuantity(int quantity) {
        Dice dice = new Dice(mock(RandomGenerator.class), DiceType.D6);

        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceGroup(dice, quantity)
        );
    }
}
