package fr.schaller.diceroller.rest.dto;

import java.util.List;

public record DiceExpressionRequest(List<DiceGroupRequest> groups) {

}
