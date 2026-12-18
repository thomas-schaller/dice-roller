package fr.schaller.diceroller.rest.controller;

import fr.schaller.diceroller.application.command.DiceExpressionCommand;
import fr.schaller.diceroller.application.command.DiceGroupCommand;
import fr.schaller.diceroller.application.port.in.DiceExpressionUseCase;
import fr.schaller.diceroller.domain.DiceExpressionResult;
import fr.schaller.diceroller.domain.DiceGroupResult;
import fr.schaller.diceroller.domain.DiceType;
import fr.schaller.diceroller.rest.mapper.DiceExpressionRestMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class DiceExpressionControllerHttpTest {

    private static final String PATH = "/api/v1/rolls";
    private DiceExpressionUseCase useCase;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        useCase = mock(DiceExpressionUseCase.class);
        mockMvc = MockMvcBuilders.standaloneSetup(
                new DiceExpressionController(useCase, new DiceExpressionRestMapper()))
                .build();
    }

    @Test
    void shouldReturnRollResultAsJson() throws Exception {
        var command = new DiceExpressionCommand(List.of(
                new DiceGroupCommand(DiceType.D6, 3, 2),
                new DiceGroupCommand(DiceType.D8, 2, -1)));
        when(useCase.roll(command)).thenReturn(new DiceExpressionResult(List.of(
                new DiceGroupResult(new int[]{3, 2, 5}, 2, DiceType.D6),
                new DiceGroupResult(new int[]{7, 4}, -1, DiceType.D8))));

        mockMvc.perform(post(PATH).contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.APPLICATION_JSON)
                        .content("""
                                {"groups":[{"faces":6,"quantity":3,"modifier":2},
                                           {"faces":8,"quantity":2,"modifier":-1}]}
                                """))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(content().json("""
                        {"groups":[{"faces":6,"values":[3,2,5],"modifier":2,"total":12},
                                   {"faces":8,"values":[7,4],"modifier":-1,"total":10}],
                         "total":22}
                        """, org.springframework.test.json.JsonCompareMode.STRICT));

        verify(useCase).roll(command);
        verifyNoMoreInteractions(useCase);
    }

    @Test
    void shouldDefaultMissingModifierToZero() throws Exception {
        var command = new DiceExpressionCommand(List.of(new DiceGroupCommand(DiceType.D6, 1, 0)));
        when(useCase.roll(command)).thenReturn(new DiceExpressionResult(List.of(
                new DiceGroupResult(new int[]{4}, 0, DiceType.D6))));

        mockMvc.perform(post(PATH).contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"groups":[{"faces":6,"quantity":1}]}
                                """))
                .andExpect(status().isOk())
                .andExpect(content().json("""
                        {"groups":[{"faces":6,"values":[4],"modifier":0,"total":4}],"total":4}
                        """, org.springframework.test.json.JsonCompareMode.STRICT));

        verify(useCase).roll(command);
        verifyNoMoreInteractions(useCase);
    }

    @Test
    void shouldDefaultExplicitNullModifierToZero() throws Exception {
        var command = new DiceExpressionCommand(List.of(new DiceGroupCommand(DiceType.D6, 1, 0)));
        when(useCase.roll(command)).thenReturn(new DiceExpressionResult(List.of(
                new DiceGroupResult(new int[]{4}, 0, DiceType.D6))));

        mockMvc.perform(post(PATH).contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"groups":[{"faces":6,"quantity":1,"modifier":null}]}
                                """))
                .andExpect(status().isOk())
                .andExpect(content().json("""
                        {"groups":[{"faces":6,"values":[4],"modifier":0,"total":4}],"total":4}
                        """, org.springframework.test.json.JsonCompareMode.STRICT));

        verify(useCase).roll(command);
        verifyNoMoreInteractions(useCase);
    }

    @Test
    void shouldRejectMalformedJson() throws Exception {
        mockMvc.perform(post(PATH).contentType(MediaType.APPLICATION_JSON)
                        .content("{"))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(useCase);
    }

    @Test
    void shouldRejectMissingBody() throws Exception {
        mockMvc.perform(post(PATH).contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(useCase);
    }

    @Test
    void shouldRejectUnsupportedContentType() throws Exception {
        mockMvc.perform(post(PATH).contentType(MediaType.TEXT_PLAIN).content("dice"))
                .andExpect(status().isUnsupportedMediaType());
        verifyNoInteractions(useCase);
    }

    @Test
    void shouldRejectGetMethod() throws Exception {
        mockMvc.perform(get(PATH))
                .andExpect(status().isMethodNotAllowed());
        verifyNoInteractions(useCase);
    }
}
