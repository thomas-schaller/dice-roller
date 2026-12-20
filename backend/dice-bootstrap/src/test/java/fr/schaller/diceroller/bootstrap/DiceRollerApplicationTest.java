package fr.schaller.diceroller.bootstrap;

import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.application.service.DiceExpressionService;
import fr.schaller.diceroller.rest.controller.DiceExpressionController;
import fr.schaller.diceroller.rest.exception.RestExceptionHandler;
import fr.schaller.diceroller.rest.mapper.DiceExpressionRestMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.web.context.WebApplicationContext;

import java.util.Random;
import java.util.random.RandomGenerator;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(
        classes = DiceRollerApplication.class,
        webEnvironment = SpringBootTest.WebEnvironment.MOCK
)
class DiceRollerApplicationTest {

    @Autowired
    private ApplicationContext context;

    @Test
    void shouldLoadApplicationContext() {
        assertInstanceOf(WebApplicationContext.class, context);
    }

    @Test
    void shouldRegisterRandomGenerator() {
        assertInstanceOf(Random.class, context.getBean(RandomGenerator.class));
    }

    @Test
    void shouldRegisterDiceExpressionUseCase() {
        assertInstanceOf(DiceExpressionService.class,
                context.getBean(DiceExpressionUseCase.class));
    }

    @Test
    void shouldRegisterDiceExpressionRestMapper() {
        assertNotNull(context.getBean(DiceExpressionRestMapper.class));
    }

    @Test
    void shouldRegisterDiceExpressionController() {
        assertNotNull(context.getBean(DiceExpressionController.class));
    }

    @Test
    void shouldRegisterRestExceptionHandler() {
        assertNotNull(context.getBean(RestExceptionHandler.class));
    }
}
