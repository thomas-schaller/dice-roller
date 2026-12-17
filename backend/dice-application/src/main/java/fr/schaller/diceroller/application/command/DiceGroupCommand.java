package fr.schaller.diceroller.application.command;

import fr.schaller.diceroller.domain.DiceType;

public record DiceGroupCommand(DiceType type, int quantity, int modifier) {

}
