package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.assertThrows;

public class DiceExpressionResultTest {

    @Test
    void shouldRejectNull() {
        assertThrows(
                NullPointerException.class,
                () -> new DiceExpressionResult(null)
        );
    }

    @Test
    void shouldRejectEmpty() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceExpressionResult(new ArrayList<>())
        );
    }

    @Test
    void shouldCalculateTotalOfMultipleGroups() {
        DiceGroupResult result1 = new DiceGroupResult(
                new int[]{3, 2, 5}, 2,DiceType.D6);

        DiceGroupResult result2 = new DiceGroupResult(
                new int[]{7, 4}, -1,DiceType.D8);

        DiceExpressionResult result = new DiceExpressionResult(
                List.of(result1, result2));

        Assertions.assertEquals(22, result.total());
    }

    @Test
    void shouldRejectNullResult() {
        DiceGroupResult result = new DiceGroupResult(
                new int[]{3, 5}, 0,DiceType.D6);

        List<DiceGroupResult> results = Arrays.asList(result, null);

        assertThrows(
                NullPointerException.class,
                () -> new DiceExpressionResult(results)
        );
    }

    @Test
    void shouldProtectResultsFromConstructorListModification() {
        DiceGroupResult groupResult = new DiceGroupResult(
                new int[]{3, 5}, 0,DiceType.D6);

        List<DiceGroupResult> results = new ArrayList<>();
        results.add(groupResult);

        DiceExpressionResult result = new DiceExpressionResult(results);

        results.clear();

        Assertions.assertEquals(List.of(groupResult), result.results());
    }

    @Test
    void shouldRejectAccessorListModification() {
        DiceGroupResult groupResult = new DiceGroupResult(
                new int[]{3, 5}, 0,DiceType.D6);

        DiceExpressionResult result = new DiceExpressionResult(
                List.of(groupResult));

        assertThrows(
                UnsupportedOperationException.class,
                () -> result.results().clear()
        );
    }

    @Test
    void shouldBeEqualWhenGroupsAreEquivalent() {
        DiceExpressionResult result1 = new DiceExpressionResult(
                List.of(
                        new DiceGroupResult(
                                new int[]{3, 5}, 0, DiceType.D6),
                        new DiceGroupResult(
                                new int[]{7}, 0, DiceType.D8)
                )
        );

        DiceExpressionResult result2 = new DiceExpressionResult(
                List.of(
                        new DiceGroupResult(
                                new int[]{5, 3}, 0, DiceType.D6),
                        new DiceGroupResult(
                                new int[]{7}, 0, DiceType.D8)
                )
        );

        Assertions.assertEquals(result1, result2);
    }

    @Test
    void shouldNotBeEqualWhenGroupOrderIsDifferent() {
        DiceGroupResult group1 = new DiceGroupResult(
                new int[]{3, 5}, 0, DiceType.D6);

        DiceGroupResult group2 = new DiceGroupResult(
                new int[]{7}, 0, DiceType.D8);

        DiceExpressionResult result1 =
                new DiceExpressionResult(List.of(group1, group2));

        DiceExpressionResult result2 =
                new DiceExpressionResult(List.of(group2, group1));

        Assertions.assertNotEquals(result1, result2);
    }

    @Test
    void shouldHaveSameHashCodeWhenGroupsAreEquivalent() {
        DiceExpressionResult result1 = new DiceExpressionResult(
                List.of(
                        new DiceGroupResult(
                                new int[]{3, 5}, 0, DiceType.D6)
                )
        );

        DiceExpressionResult result2 = new DiceExpressionResult(
                List.of(
                        new DiceGroupResult(
                                new int[]{5, 3}, 0, DiceType.D6)
                )
        );

        Assertions.assertEquals(
                result1.hashCode(),
                result2.hashCode()
        );
    }

    @ParameterizedTest
    @ValueSource(ints = {21, 1000})
    void shouldRejectExcessiveGroup(int groupQuantity) {
        DiceGroupResult group = new DiceGroupResult(new int[]{2}, 0, DiceType.D6);
        List<DiceGroupResult> groups = Collections.nCopies(groupQuantity, group);

        assertThrows(IllegalArgumentException.class,
                () -> new DiceExpressionResult(groups));
    }

    @ParameterizedTest
    @ValueSource(ints = {1, 20})
    void shouldAcceptBoundaryGroupCounts(int groupQuantity) {
        DiceGroupResult group = new DiceGroupResult(new int[]{2}, 0, DiceType.D6);
        List<DiceGroupResult> groups = Collections.nCopies(groupQuantity, group);
        Assertions.assertEquals(groupQuantity, new DiceExpressionResult(groups).results().size());
    }
}
