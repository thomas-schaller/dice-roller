package fr.schaller.diceroller.application.service;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.domain.DiceExpressionResult;
import fr.schaller.diceroller.domain.DiceGroupResult;
import fr.schaller.diceroller.domain.DiceType;

import java.util.List;

public class DiceExpressionService implements DiceExpressionUseCase {
    @Override
    public DiceExpressionResult roll(DiceExpressionCommand command) {

        return new DiceExpressionResult(List.of(new DiceGroupResult(new int[]{1},0, DiceType.D6)));
    }
}
