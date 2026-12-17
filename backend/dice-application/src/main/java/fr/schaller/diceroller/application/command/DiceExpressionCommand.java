package fr.schaller.diceroller.application.command;

import java.util.List;

public record DiceExpressionCommand(List<DiceGroupCommand> groups) {
    public DiceExpressionCommand {
        groups = List.copyOf(groups);
    }
}
