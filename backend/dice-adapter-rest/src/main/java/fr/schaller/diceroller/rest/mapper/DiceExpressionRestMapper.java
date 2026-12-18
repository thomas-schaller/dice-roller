package fr.schaller.diceroller.rest.mapper;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;

import fr.schaller.diceroller.domain.DiceType;
import fr.schaller.diceroller.rest.dto.DiceExpressionRequest;

public class DiceExpressionRestMapper {
    public DiceExpressionCommand toCommand(DiceExpressionRequest request) {

            return new DiceExpressionCommand(request.groups().stream().map(diceGroupRequest -> new DiceGroupCommand(DiceType.fromFaces(diceGroupRequest.faces()),diceGroupRequest.quantity(),diceGroupRequest.modifier())).toList());
        }

}
