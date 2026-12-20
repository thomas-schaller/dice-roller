package fr.schaller.diceroller.bootstrap;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.web.context.WebApplicationContext;

import static org.junit.jupiter.api.Assertions.assertInstanceOf;

@SpringBootTest(
        classes = DiceRollerApplication.class,
        webEnvironment = SpringBootTest.WebEnvironment.MOCK,
        useMainMethod = SpringBootTest.UseMainMethod.ALWAYS
)
class DiceRollerApplicationMainTest {

    @Autowired
    private ApplicationContext context;

    @Test
    void shouldStartApplicationUsingMainMethod() {
        assertInstanceOf(WebApplicationContext.class, context);
    }
}
