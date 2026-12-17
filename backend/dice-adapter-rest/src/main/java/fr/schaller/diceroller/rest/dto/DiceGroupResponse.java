package fr.schaller.diceroller.rest.dto;

import java.util.List;

public record DiceGroupResponse(int faces, List<Integer> values, int modifier, long total) {
    public DiceGroupResponse {
        values = List.copyOf(values);
    }
}
