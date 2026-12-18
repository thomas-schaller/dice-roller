package fr.schaller.diceroller.rest.controller;

import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.rest.dto.DiceExpressionRequest;
import fr.schaller.diceroller.rest.dto.DiceExpressionResponse;
import fr.schaller.diceroller.rest.mapper.DiceExpressionRestMapper;

public class DiceExpressionController {

    public DiceExpressionController(DiceExpressionUseCase useCase,
                                    DiceExpressionRestMapper mapper) {
        // TODO: initialize dependencies.
    }

    public DiceExpressionResponse roll(DiceExpressionRequest request) {
        throw new UnsupportedOperationException("Not implemented yet");
    }
}
