package fr.schaller.diceroller.application.port.in;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.domain.DiceExpressionResult;

public interface DiceExpressionUseCase {

    DiceExpressionResult roll(DiceExpressionCommand command);

}
