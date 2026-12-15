import fr.schaller.diceroller.DiceType;
import fr.schaller.diceroller.domain.Dice;
import org.junit.jupiter.api.Test;

import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

public class DiceTest {

    @Test
    void shouldRollD6() {
        // Given
        RandomGenerator randomGenerator = mock(RandomGenerator.class);
        when(randomGenerator.nextInt(1, 7)).thenReturn(4);

        Dice dice = new Dice(randomGenerator,DiceType.D6);

        // When
        int result = dice.roll();

        // Then
        assertEquals(4, result);
        verify(randomGenerator).nextInt(1, 7);
    }

    @Test
    void shouldRollD20() {
        // Given
        RandomGenerator randomGenerator = mock(RandomGenerator.class);
        when(randomGenerator.nextInt(1, 21)).thenReturn(10);

        Dice dice = new Dice(randomGenerator,DiceType.D20);

        // When
        int result = dice.roll();

        // Then
        assertEquals(10, result);
        verify(randomGenerator).nextInt(1, 21);
    }
}
