package fr.schaller.diceroller.rest.dto;

import java.util.List;

public record DiceExpressionResponse(List<DiceGroupResponse> groups,long total) {
    public DiceExpressionResponse{
        groups=List.copyOf(groups);
    }
}
