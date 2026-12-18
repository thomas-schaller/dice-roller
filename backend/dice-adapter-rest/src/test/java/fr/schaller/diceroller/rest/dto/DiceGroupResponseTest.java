package fr.schaller.diceroller.rest.dto;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class DiceGroupResponseTest {
    @Test
    void shouldDescribeDiceGroupResult() {
        DiceGroupResponse response = new DiceGroupResponse(
                6,
                List.of(5, 3, 2),
                2,
                12L
        );

        Assertions.assertEquals(6, response.faces());
        Assertions.assertEquals(List.of(5, 3, 2), response.values());
        Assertions.assertEquals(2, response.modifier());
        Assertions.assertEquals(12L, response.total());
    }
    @Test
    void shouldProtectValuesFromConstructorListModification() {
        List<Integer> values = new ArrayList<>(List.of(5, 3, 2));
        DiceGroupResponse response = new DiceGroupResponse(6, values, 2, 12L);

        values.clear();

        Assertions.assertEquals(List.of(5, 3, 2), response.values());
    }

    @Test
    void shouldRejectAccessorListModification() {
        DiceGroupResponse response = new DiceGroupResponse(
                6, new ArrayList<>(List.of(5, 3, 2)), 2, 12L);

        Assertions.assertThrows(UnsupportedOperationException.class,
                () -> response.values().clear());
        Assertions.assertEquals(List.of(5, 3, 2), response.values());
    }

    @Test
    void shouldRejectNullValues() {
        Assertions.assertThrows(NullPointerException.class,
                () -> new DiceGroupResponse(6, null, 2, 12L));
    }

    @Test
    void shouldRejectNullValue() {
        List<Integer> values = Arrays.asList(5, null, 2);

        Assertions.assertThrows(NullPointerException.class,
                () -> new DiceGroupResponse(6, values, 2, 12L));
    }
}
