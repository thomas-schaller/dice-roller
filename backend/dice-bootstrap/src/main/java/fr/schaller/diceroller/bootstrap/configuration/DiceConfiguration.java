package fr.schaller.diceroller.bootstrap.configuration;

import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.application.service.DiceExpressionService;
import fr.schaller.diceroller.rest.mapper.DiceExpressionRestMapper;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Random;
import java.util.random.RandomGenerator;

@Configuration
public class DiceConfiguration {

    @Bean
    public RandomGenerator randomGenerator() {
        return new Random();
    }

    @Bean
    public DiceExpressionUseCase diceExpressionUseCase(RandomGenerator randomGenerator) {
        return new DiceExpressionService(randomGenerator);
    }

    @Bean
    public DiceExpressionRestMapper diceExpressionRestMapper() {
        return new DiceExpressionRestMapper();
    }
}
