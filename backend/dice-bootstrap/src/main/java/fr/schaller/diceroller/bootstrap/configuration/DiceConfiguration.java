package fr.schaller.diceroller.bootstrap.configuration;

import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.rest.mapper.DiceExpressionRestMapper;

import java.util.random.RandomGenerator;

public class DiceConfiguration {

    public RandomGenerator randomGenerator() {
        throw new UnsupportedOperationException("Not implemented yet");
    }

    public DiceExpressionUseCase diceExpressionUseCase(RandomGenerator randomGenerator) {
        throw new UnsupportedOperationException("Not implemented yet");
    }

    public DiceExpressionRestMapper diceExpressionRestMapper() {
        throw new UnsupportedOperationException("Not implemented yet");
    }
}
