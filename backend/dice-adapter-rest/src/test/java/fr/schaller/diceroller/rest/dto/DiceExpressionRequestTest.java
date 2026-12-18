package fr.schaller.diceroller.rest.dto;

import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

class DiceExpressionRequestTest {

    @Test
    void shouldDescribeDiceExpression() {
        DiceGroupRequest group1 = new DiceGroupRequest(6, 3, 2);
        DiceGroupRequest group2 = new DiceGroupRequest(8, 2, -1);

        DiceExpressionRequest request =
                new DiceExpressionRequest(List.of(group1, group2));

        Assertions.assertEquals(
                List.of(group1, group2),
                request.groups()
        );
    }
    @Test
    void shouldProtectGroupsFromConstructorListModification() {
        DiceGroupRequest group = new DiceGroupRequest(6, 3, 2);
        List<DiceGroupRequest> groups = new ArrayList<>(List.of(group));
        DiceExpressionRequest request = new DiceExpressionRequest(groups);

        groups.clear();

        Assertions.assertEquals(List.of(group), request.groups());
    }

    @Test
    void shouldRejectAccessorListModification() {
        DiceGroupRequest group = new DiceGroupRequest(6, 3, 2);
        DiceExpressionRequest request =
                new DiceExpressionRequest(new ArrayList<>(List.of(group)));

        Assertions.assertThrows(UnsupportedOperationException.class,
                () -> request.groups().clear());
        Assertions.assertEquals(List.of(group), request.groups());
    }

    @Test
    void shouldRejectNullGroups() {
        Assertions.assertThrows(NullPointerException.class,
                () -> new DiceExpressionRequest(null));
    }

    @Test
    void shouldRejectNullGroup() {
        DiceGroupRequest group = new DiceGroupRequest(6, 3, 2);
        List<DiceGroupRequest> groups = Arrays.asList(group, null);

        Assertions.assertThrows(NullPointerException.class,
                () -> new DiceExpressionRequest(groups));
    }
}
