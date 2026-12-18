package fr.schaller.diceroller.rest.mapper;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.domain.DiceExpressionResult;
import fr.schaller.diceroller.domain.DiceGroupResult;
import fr.schaller.diceroller.domain.DiceType;
import fr.schaller.diceroller.rest.dto.DiceExpressionRequest;
import fr.schaller.diceroller.rest.dto.DiceExpressionResponse;
import fr.schaller.diceroller.rest.dto.DiceGroupRequest;
import fr.schaller.diceroller.rest.dto.DiceGroupResponse;

import java.util.Arrays;
import java.util.List;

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

    public DiceExpressionResponse toResponse(DiceExpressionResult result) {
        return new DiceExpressionResponse(
                result.results().stream().map(this::toDiceGroupResponse).toList(),result.total());
    }

    private DiceGroupResponse toDiceGroupResponse(DiceGroupResult result) {
        return new DiceGroupResponse( result.type().getFaces(),  Arrays.stream(result.results()).boxed().toList(),result.modifier(),result.total());
    }
}
