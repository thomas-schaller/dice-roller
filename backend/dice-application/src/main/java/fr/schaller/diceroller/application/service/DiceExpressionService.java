package fr.schaller.diceroller.application.service;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.domain.Dice;
import fr.schaller.diceroller.domain.DiceExpression;
import fr.schaller.diceroller.domain.DiceExpressionResult;
import fr.schaller.diceroller.domain.DiceGroup;

import java.util.List;
import java.util.Objects;
import java.util.random.RandomGenerator;

public class DiceExpressionService implements DiceExpressionUseCase {

    private final RandomGenerator randomGenerator;

    public DiceExpressionService(RandomGenerator randomGenerator) {
        this.randomGenerator = Objects.requireNonNull(randomGenerator);
    }

    @Override
    public DiceExpressionResult roll(DiceExpressionCommand command) {
        List<DiceGroup> groups = command.groups().stream()
                .map(this::toDiceGroup)
                .toList();

        return new DiceExpression(groups).roll();
    }

    private DiceGroup toDiceGroup(DiceGroupCommand command) {
        Dice dice = new Dice(randomGenerator, command.type());
        return new DiceGroup(dice, command.quantity(), command.modifier());
    }
}
