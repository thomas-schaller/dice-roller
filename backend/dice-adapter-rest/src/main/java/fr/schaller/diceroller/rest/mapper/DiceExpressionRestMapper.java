package fr.schaller.diceroller.rest.mapper;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.domain.DiceType;
import fr.schaller.diceroller.rest.dto.DiceExpressionRequest;

import java.util.List;

public class DiceExpressionRestMapper {
    public DiceExpressionCommand toCommand(DiceExpressionRequest request) {
        return new DiceExpressionCommand(
                List.of(new DiceGroupCommand(DiceType.D6, 3, 2)));
    }
}
