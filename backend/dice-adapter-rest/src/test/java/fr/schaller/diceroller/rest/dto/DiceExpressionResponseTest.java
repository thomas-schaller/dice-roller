package fr.schaller.diceroller.rest.dto;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class DiceExpressionResponseTest {
    @Test
    void shouldDescribeDiceExpressionResult() {
        DiceGroupResponse group1 = new DiceGroupResponse(
                6, List.of(5, 3, 2), 2, 12L
        );

        DiceGroupResponse group2 = new DiceGroupResponse(
                8, List.of(7, 4), -1, 10L
        );

        DiceExpressionResponse response =
                new DiceExpressionResponse(
                        List.of(group1, group2), 22L
                );

        Assertions.assertEquals(
                List.of(group1, group2),
                response.groups()
        );
        Assertions.assertEquals(22L, response.total());
    }
    @Test
    void shouldProtectGroupsFromConstructorListModification() {
        DiceGroupResponse group = new DiceGroupResponse(6, List.of(5, 3, 2), 2, 12L);
        List<DiceGroupResponse> groups = new ArrayList<>(List.of(group));
        DiceExpressionResponse response = new DiceExpressionResponse(groups, 12L);

        groups.clear();

        Assertions.assertEquals(List.of(group), response.groups());
    }

    @Test
    void shouldRejectAccessorListModification() {
        DiceGroupResponse group = new DiceGroupResponse(6, List.of(5, 3, 2), 2, 12L);
        DiceExpressionResponse response =
                new DiceExpressionResponse(new ArrayList<>(List.of(group)), 12L);

        Assertions.assertThrows(UnsupportedOperationException.class,
                () -> response.groups().clear());
        Assertions.assertEquals(List.of(group), response.groups());
    }

    @Test
    void shouldRejectNullGroups() {
        Assertions.assertThrows(NullPointerException.class,
                () -> new DiceExpressionResponse(null, 12L));
    }

    @Test
    void shouldRejectNullGroup() {
        DiceGroupResponse group = new DiceGroupResponse(6, List.of(5, 3, 2), 2, 12L);
        List<DiceGroupResponse> groups = Arrays.asList(group, null);

        Assertions.assertThrows(NullPointerException.class,
                () -> new DiceExpressionResponse(groups, 12L));
    }
}
