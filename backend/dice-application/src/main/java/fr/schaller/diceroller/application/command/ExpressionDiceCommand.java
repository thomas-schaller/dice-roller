package fr.schaller.diceroller.application.command;

import java.util.List;

public record ExpressionDiceCommand(List<DiceGroupCommand> groups) {
    public ExpressionDiceCommand {
        groups = List.copyOf(groups);
    }
}
