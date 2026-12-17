package fr.schaller.diceroller.rest.dto;

import java.util.List;

public record DiceExpressionRequest(List<DiceGroupRequest> groups) {
    public DiceExpressionRequest {
        groups = List.copyOf(groups);
    }
}
