package fr.schaller.diceroller.application.command;

import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.application.service.DiceExpressionService;
import fr.schaller.diceroller.domain.DiceExpressionResult;
import fr.schaller.diceroller.domain.DiceType;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;

import java.util.List;

public class DiceExpressionServiceTest {

    @Test
    public void roll1D6()
    {
        DiceExpressionUseCase useCase = new DiceExpressionService();
        DiceExpressionCommand command = new DiceExpressionCommand(List.of(new DiceGroupCommand(DiceType.D6,1,0)));
        DiceExpressionResult result = useCase.roll(command);
        Assertions.assertEquals(DiceType.D6,result.results().get(0).type());
    }
    @Test
    public void roll1D12()
    {
        DiceExpressionUseCase useCase = new DiceExpressionService();
        DiceExpressionCommand command = new DiceExpressionCommand(List.of(new DiceGroupCommand(DiceType.D12,1,0)));
        DiceExpressionResult result = useCase.roll(command);
        Assertions.assertEquals(DiceType.D12,result.results().get(0).type());
    }
}
