package fr.schaller.diceroller.rest.controller;

import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.rest.dto.DiceExpressionRequest;
import fr.schaller.diceroller.rest.dto.DiceExpressionResponse;
import fr.schaller.diceroller.rest.mapper.DiceExpressionRestMapper;
import org.jspecify.annotations.NonNull;
import org.springframework.web.bind.annotation.*;

import java.util.Objects;

@RestController
@RequestMapping("/api/v1")
public class DiceExpressionController {

    private final DiceExpressionUseCase useCase;
    private final DiceExpressionRestMapper mapper;

    public DiceExpressionController(@NonNull DiceExpressionUseCase useCase,
                                    @NonNull DiceExpressionRestMapper mapper) {
        this.useCase = Objects.requireNonNull(useCase);
        this.mapper = Objects.requireNonNull(mapper);
    }

    @PostMapping("rolls")
    public DiceExpressionResponse roll( @NonNull @RequestBody DiceExpressionRequest request) {
        Objects.requireNonNull(request);
        return mapper.toResponse(useCase.roll(mapper.toCommand(request)));
    }
}
