package fr.schaller.diceroller.rest.mapper;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.domain.DiceType;
import fr.schaller.diceroller.rest.dto.DiceExpressionRequest;
import fr.schaller.diceroller.rest.dto.DiceGroupRequest;

public class DiceExpressionRestMapper {

    public DiceExpressionCommand toCommand(DiceExpressionRequest request) {
        return new DiceExpressionCommand(
                request.groups().stream()
                        .map(this::toGroupCommand)
                        .toList()
        );
    }

    private DiceGroupCommand toGroupCommand(DiceGroupRequest request) {
        return new DiceGroupCommand(
                DiceType.fromFaces(request.faces()),
                request.quantity(),
                request.modifier()
        );
    }
}
