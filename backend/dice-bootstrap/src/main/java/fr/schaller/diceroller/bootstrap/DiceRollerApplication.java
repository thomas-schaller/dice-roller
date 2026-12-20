package fr.schaller.diceroller.bootstrap;

import fr.schaller.diceroller.bootstrap.configuration.DiceConfiguration;
import fr.schaller.diceroller.rest.controller.DiceExpressionController;
import fr.schaller.diceroller.rest.exception.RestExceptionHandler;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.context.annotation.Import;

@SpringBootConfiguration
@EnableAutoConfiguration
@Import({
        DiceConfiguration.class,
        DiceExpressionController.class,
        RestExceptionHandler.class
})
public class DiceRollerApplication {


    public static void main(String[] args) {

        SpringApplication.run(DiceRollerApplication.class,args);
    }
}
