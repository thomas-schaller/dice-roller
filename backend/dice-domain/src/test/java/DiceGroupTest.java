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
    void shouldRollThreeDice()
    {
        Dice dice = mock(Dice.class);
        when(dice.roll()).thenReturn(3,2,5);
        DiceGroup diceGroup = new DiceGroup(dice, 3);
        int result = diceGroup.roll();
        assertEquals(10, result);
        verify(dice,times(3)).roll();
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
