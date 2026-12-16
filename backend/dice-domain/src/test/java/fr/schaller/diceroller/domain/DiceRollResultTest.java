package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertThrows;

public class DiceRollResultTest {

    @Test
    void shouldRejectNullArray() {
        assertThrows(
                NullPointerException.class,
                () -> new DiceRollResult(null)
        );
    }

    @Test
    void shouldRejectEmptyArray() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceRollResult(new ArrayList<>())
        );
    }

    @Test
    void shouldCalculateTotalOfMultipleGroups() {
        DiceGroupResult result1 = new DiceGroupResult(
                new int[]{3, 2, 5}, 2,DiceType.D6);

        DiceGroupResult result2 = new DiceGroupResult(
                new int[]{7, 4}, -1,DiceType.D8);

        DiceRollResult result = new DiceRollResult(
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
                () -> new DiceRollResult(results)
        );
    }

    @Test
    void shouldProtectResultsFromConstructorListModification() {
        DiceGroupResult groupResult = new DiceGroupResult(
                new int[]{3, 5}, 0,DiceType.D6);

        List<DiceGroupResult> results = new ArrayList<>();
        results.add(groupResult);

        DiceRollResult result = new DiceRollResult(results);

        results.clear();

        Assertions.assertEquals(List.of(groupResult), result.results());
    }

    @Test
    void shouldRejectAccessorListModification() {
        DiceGroupResult groupResult = new DiceGroupResult(
                new int[]{3, 5}, 0,DiceType.D6);

        DiceRollResult result = new DiceRollResult(
                List.of(groupResult));

        assertThrows(
                UnsupportedOperationException.class,
                () -> result.results().clear()
        );
    }
}

