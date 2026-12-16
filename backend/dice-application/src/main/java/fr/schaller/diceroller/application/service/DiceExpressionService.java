package fr.schaller.diceroller.application.service;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.domain.*;

import java.util.List;
import java.util.random.RandomGenerator;

public class DiceExpressionService implements DiceExpressionUseCase {
    @Override
    public DiceExpressionResult roll(DiceExpressionCommand command) {
        DiceExpression expression = new DiceExpression(command.groups().stream().map(diceGroupCommand -> new DiceGroup(new Dice(RandomGenerator.getDefault(),diceGroupCommand.type()),diceGroupCommand.quantity(),diceGroupCommand.modifier())).toList());
        return expression.roll();
    }
}
