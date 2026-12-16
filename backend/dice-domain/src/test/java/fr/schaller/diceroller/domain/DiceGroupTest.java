package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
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
        when(dice.getDiceType()).thenReturn(DiceType.D8);
        DiceGroup diceGroup = new DiceGroup(dice, 3);
        DiceGroupResult result = diceGroup.roll();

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
        when(dice.getDiceType()).thenReturn(DiceType.D8);
        DiceGroup diceGroup = new DiceGroup(dice, 3, modifier);

        DiceGroupResult result = diceGroup.roll();

        assertArrayEquals(new int[]{3, 2, 5}, result.results());
        assertEquals(modifier, result.modifier());

        verify(dice, times(3)).roll();
    }

    @ParameterizedTest
    @EnumSource(DiceType.class)
    void shouldPreserveDiceType(DiceType diceType) {
        Dice dice = mock(Dice.class);

        when(dice.getDiceType()).thenReturn(diceType);
        when(dice.roll()).thenReturn(1);

        DiceGroup group = new DiceGroup(dice, 3);

        DiceGroupResult result = group.roll();

        assertEquals(diceType, result.type());
    }


    private DiceGroup group(DiceType type, int quantity, int modifier) {
        return new DiceGroup(new Dice(mock(RandomGenerator.class), type), quantity, modifier);
    }

    @Test
    void shouldBeEqualWhenGroupsAreEquivalent() {
        assertEquals(group(DiceType.D6, 3, 2), group(DiceType.D6, 3, 2));
    }

    @Test
    void shouldNotBeEqualWhenQuantitiesAreDifferent() {
        assertNotEquals(group(DiceType.D6, 3, 2), group(DiceType.D6, 4, 2));
    }

    @Test
    void shouldNotBeEqualWhenDiceTypesAreDifferent() {
        assertNotEquals(group(DiceType.D6, 3, 2), group(DiceType.D8, 3, 2));
    }

    @Test
    void shouldNotBeEqualWhenModifiersAreDifferent() {
        assertNotEquals(group(DiceType.D6, 3, 2), group(DiceType.D6, 3, -2));
    }

    @Test
    void shouldHaveSameHashCodeWhenGroupsAreEquivalent() {
        assertEquals(group(DiceType.D6, 3, 2).hashCode(),
                group(DiceType.D6, 3, 2).hashCode());
    }

    @ParameterizedTest
    @ValueSource(ints = {101, 1000, Integer.MAX_VALUE})
    void shouldRejectExcessiveQuantity(int quantity) {
        Dice dice = new Dice(
                mock(RandomGenerator.class),
                DiceType.D6
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceGroup(dice, quantity)
        );
    }

    @ParameterizedTest
    @ValueSource(ints = {1, 100})
    void shouldAcceptBoundaryQuantities(int quantity) {
        Dice dice = new Dice(mock(RandomGenerator.class), DiceType.D6);
        assertDoesNotThrow(() -> new DiceGroup(dice, quantity));
    }
}
