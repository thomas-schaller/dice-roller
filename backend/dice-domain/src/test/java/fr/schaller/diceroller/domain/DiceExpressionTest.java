package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Collections;
import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

public class DiceExpressionTest {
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

        DiceExpression diceExpression = new DiceExpression(
                List.of(group1, group2));

        DiceExpressionResult result = diceExpression.roll();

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
                () -> new DiceExpression(null)
        );
    }

    @Test
    void shouldRejectEmptyGroups() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceExpression(List.of())
        );
    }

    @Test
    void shouldRejectNullGroup() {
        List<DiceGroup> groups = Arrays.asList(
                mock(DiceGroup.class), null);

        assertThrows(
                NullPointerException.class,
                () -> new DiceExpression(groups)
        );
    }

    @Test
    void shouldRollSingleDiceGroup() {
        DiceGroup group = mock(DiceGroup.class);
        DiceGroupResult groupResult = new DiceGroupResult(
                new int[]{3, 5}, 2,DiceType.D6);

        when(group.roll()).thenReturn(groupResult);

        DiceExpression diceExpression = new DiceExpression(List.of(group));

        DiceExpressionResult result = diceExpression.roll();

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

        DiceExpression diceExpression = new DiceExpression(groups);

        groups.clear();

        Assertions.assertEquals(
                List.of(groupResult),
                diceExpression.roll().results()
        );

        verify(group).roll();
    }



    private DiceGroup group(DiceType type, int quantity, int modifier) {
        return new DiceGroup(new Dice(mock(RandomGenerator.class), type),
                quantity, modifier);
    }

    @Test
    void shouldBeEqualWhenGroupsAreEquivalent() {
        DiceExpression first = new DiceExpression(List.of(
                group(DiceType.D6, 3, 2), group(DiceType.D8, 2, -1)));
        DiceExpression second = new DiceExpression(List.of(
                group(DiceType.D6, 3, 2), group(DiceType.D8, 2, -1)));
        Assertions.assertEquals(first, second);
    }

    @Test
    void shouldNotBeEqualWhenGroupOrderIsDifferent() {
        DiceExpression first = new DiceExpression(List.of(
                group(DiceType.D6, 3, 2), group(DiceType.D8, 2, -1)));
        DiceExpression second = new DiceExpression(List.of(
                group(DiceType.D8, 2, -1), group(DiceType.D6, 3, 2)));
        Assertions.assertNotEquals(first, second);
    }

    @Test
    void shouldNotBeEqualWhenGroupCountsAreDifferent() {
        DiceExpression first = new DiceExpression(List.of(group(DiceType.D6, 3, 2)));
        DiceExpression second = new DiceExpression(List.of(
                group(DiceType.D6, 3, 2), group(DiceType.D6, 3, 2)));
        Assertions.assertNotEquals(first, second);
    }

    @Test
    void shouldNotBeEqualWhenGroupsAreDifferent() {
        DiceExpression first = new DiceExpression(List.of(group(DiceType.D6, 3, 2)));
        DiceExpression second = new DiceExpression(List.of(group(DiceType.D6, 3, -2)));
        Assertions.assertNotEquals(first, second);
    }

    @Test
    void shouldHaveSameHashCodeWhenExpressionsAreEquivalent() {
        DiceExpression first = new DiceExpression(List.of(
                group(DiceType.D6, 3, 2), group(DiceType.D8, 2, -1)));
        DiceExpression second = new DiceExpression(List.of(
                group(DiceType.D6, 3, 2), group(DiceType.D8, 2, -1)));
        Assertions.assertEquals(first.hashCode(), second.hashCode());
    }

    @ParameterizedTest
    @ValueSource(ints = {21, 1000})
    void shouldRejectExcessiveGroup(int groupQuantity) {
        DiceGroup group = group(DiceType.D6, 5, 0);
        List<DiceGroup> groups = Collections.nCopies(groupQuantity, group);

        assertThrows(IllegalArgumentException.class,
                () -> new DiceExpression(groups));
    }

    @ParameterizedTest
    @ValueSource(ints = {1, 20})
    void shouldAcceptBoundaryGroupCounts(int groupQuantity) {
        DiceGroup group = group(DiceType.D6, 5, 0);
        List<DiceGroup> groups = Collections.nCopies(groupQuantity, group);
        Assertions.assertDoesNotThrow(() -> new DiceExpression(groups));
    }
}
