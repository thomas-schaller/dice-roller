package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

public class DiceRollTest {
    @Test
    void shouldRollMultipleDiceGroups() {
        DiceGroup group1 = mock(DiceGroup.class);
        DiceGroup group2 = mock(DiceGroup.class);

        DiceGroupResult result1 = new DiceGroupResult(
                new int[]{3, 2, 5}, 2,DiceType.D6);

        DiceGroupResult result2 = new DiceGroupResult(
                new int[]{7, 4}, -1,DiceType.D8);

        when(group1.roll()).thenReturn(result1);
        when(group2.roll()).thenReturn(result2);

        DiceRoll diceRoll = new DiceRoll(
                List.of(group1, group2));

        DiceRollResult result = diceRoll.roll();

        Assertions.assertEquals(
                List.of(result1, result2),
                result.results());

        verify(group1, times(1)).roll();
        verify(group2, times(1)).roll();
    }

    @Test
    @SuppressWarnings("DataFlowIssue")
    void shouldRejectNullGroups() {
        assertThrows(
                NullPointerException.class,
                () -> new DiceRoll(null)
        );
    }

    @Test
    void shouldRejectEmptyGroups() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceRoll(List.of())
        );
    }

    @Test
    void shouldRejectNullGroup() {
        List<DiceGroup> groups = Arrays.asList(
                mock(DiceGroup.class), null);

        assertThrows(
                NullPointerException.class,
                () -> new DiceRoll(groups)
        );
    }

    @Test
    void shouldRollSingleDiceGroup() {
        DiceGroup group = mock(DiceGroup.class);
        DiceGroupResult groupResult = new DiceGroupResult(
                new int[]{3, 5}, 2,DiceType.D6);

        when(group.roll()).thenReturn(groupResult);

        DiceRoll diceRoll = new DiceRoll(List.of(group));

        DiceRollResult result = diceRoll.roll();

        Assertions.assertEquals(List.of(groupResult), result.results());

        verify(group).roll();
    }

    @Test
    void shouldProtectGroupsFromConstructorListModification() {
        DiceGroup group = mock(DiceGroup.class);
        DiceGroupResult groupResult = new DiceGroupResult(
                new int[]{3, 5}, 2,DiceType.D6);

        when(group.roll()).thenReturn(groupResult);

        List<DiceGroup> groups = new ArrayList<>();
        groups.add(group);

        DiceRoll diceRoll = new DiceRoll(groups);

        groups.clear();

        Assertions.assertEquals(
                List.of(groupResult),
                diceRoll.roll().results()
        );

        verify(group).roll();
    }


}
