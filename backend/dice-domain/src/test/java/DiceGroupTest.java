import fr.schaller.diceroller.DiceType;
import fr.schaller.diceroller.domain.Dice;
import fr.schaller.diceroller.domain.DiceGroup;
import fr.schaller.diceroller.domain.DiceResult;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.mockito.Mockito.times;

public class DiceGroupTest {

    @Test
    void shouldRollThreeDice()
    {
        Dice dice = mock(Dice.class);
        when(dice.roll()).thenReturn(3,2,5);
        DiceGroup diceGroup = new DiceGroup(dice, 3);
        DiceResult result = diceGroup.roll();

        assertArrayEquals(new int[]{3, 2, 5},result.results());
        assertEquals(10,result.sum());
        verify(dice,times(3)).roll();
        assertEquals(0, result.modifier());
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

    @ParameterizedTest
    @ValueSource(ints = {2, -5, 0})
    void shouldRollThreeDiceWithModifier(int modifier) {
        Dice dice = mock(Dice.class);
        when(dice.roll()).thenReturn(3, 2, 5);

        DiceGroup diceGroup = new DiceGroup(dice, 3, modifier);

        DiceResult result = diceGroup.roll();

        assertArrayEquals(new int[]{3, 2, 5}, result.results());
        assertEquals(modifier, result.modifier());

        verify(dice, times(3)).roll();
    }


}
