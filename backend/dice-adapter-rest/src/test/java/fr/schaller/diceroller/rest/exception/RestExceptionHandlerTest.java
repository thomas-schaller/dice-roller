package fr.schaller.diceroller.rest.exception;

import fr.schaller.diceroller.application.service.DiceExpressionService;
import fr.schaller.diceroller.rest.controller.DiceExpressionController;
import fr.schaller.diceroller.rest.mapper.DiceExpressionRestMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.random.RandomGenerator;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class RestExceptionHandlerTest {

    private static final String PATH = "/api/v1/rolls";
    private RandomGenerator generator;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        generator = mock(RandomGenerator.class);
        mockMvc = MockMvcBuilders.standaloneSetup(
                new DiceExpressionController(new DiceExpressionService(generator),
                        new DiceExpressionRestMapper()))
                .setControllerAdvice(new RestExceptionHandler())
                .build();
    }

    @Test
    void shouldReturnProblemDetailForUnsupportedDiceType() throws Exception {
        assertBadRequest("""
                {"groups":[{"faces":7,"quantity":1}]}
                """, "Unsupported number of dice faces: 7");
    }

    @ParameterizedTest
    @ValueSource(ints = {-1, 0, 101})
    void shouldReturnProblemDetailForInvalidQuantity(int quantity) throws Exception {
        assertBadRequest("""
                {"groups":[{"faces":6,"quantity":%d}]}
                """.formatted(quantity), "La quantité doit être comprise entre 1 et 100");
    }

    @Test
    void shouldReturnProblemDetailForEmptyExpression() throws Exception {
        assertBadRequest("""
                {"groups":[]}
                """, "Le nombre de groupes doit être compris entre 1 et 20");
    }

    @Test
    void shouldReturnProblemDetailForTooManyGroups() throws Exception {
        String group = "{\"faces\":6,\"quantity\":1}";
        String body = "{\"groups\":[" + String.join(",", java.util.Collections.nCopies(21, group)) + "]}";
        assertBadRequest(body, "Le nombre de groupes doit être compris entre 1 et 20");
    }

    @ParameterizedTest
    @ValueSource(strings = {"{", "", "{\"groups\":null}", "{}", "{\"groups\":[null]}",
            "{\"groups\":[{\"quantity\":1}]}", "{\"groups\":[{\"faces\":6}]}"})
    void shouldReturnProblemDetailForUnreadableRequest(String body) throws Exception {
        assertBadRequest(body, "Le corps de la requête est absent ou invalide.");
    }

    @Test
    void shouldNotRollWhenLaterGroupIsInvalid() throws Exception {
        assertBadRequest("""
                {"groups":[{"faces":6,"quantity":1},{"faces":8,"quantity":0}]}
                """, "La quantité doit être comprise entre 1 et 100");
    }

    @Test
    void shouldNotConvertUnexpectedNullPointerExceptionToBadRequest() {
        when(generator.nextInt(1, 7)).thenThrow(new NullPointerException("Internal failure"));
        var exception = org.junit.jupiter.api.Assertions.assertThrows(
                jakarta.servlet.ServletException.class,
                () -> mockMvc.perform(post(PATH).contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"groups":[{"faces":6,"quantity":1}]}
                                """)));
        org.junit.jupiter.api.Assertions.assertInstanceOf(NullPointerException.class, exception.getCause());
    }

    private void assertBadRequest(String body, String detail) throws Exception {
        mockMvc.perform(post(PATH).contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.APPLICATION_PROBLEM_JSON).content(body))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
                .andExpect(jsonPath("$.type").value("about:blank"))
                .andExpect(jsonPath("$.title").value("Bad Request"))
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.detail").value(detail))
                .andExpect(jsonPath("$.instance").value(PATH));
        verifyNoInteractions(generator);
    }
}
