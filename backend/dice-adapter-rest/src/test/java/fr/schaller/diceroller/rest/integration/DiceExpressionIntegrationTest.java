package fr.schaller.diceroller.rest.integration;

import fr.schaller.diceroller.application.service.DiceExpressionService;
import fr.schaller.diceroller.rest.controller.DiceExpressionController;
import fr.schaller.diceroller.rest.exception.RestExceptionHandler;
import fr.schaller.diceroller.rest.mapper.DiceExpressionRestMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.http.MediaType;
import org.springframework.test.json.JsonCompareMode;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Collections;
import java.util.random.RandomGenerator;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class DiceExpressionIntegrationTest {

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
    void shouldRollSingleDie() throws Exception {
        when(generator.nextInt(1, 7)).thenReturn(4);
        assertRoll(request(group(6, 1, 0)), response(result(6, "4", 0, 4), 4));
        verify(generator).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }

    @ParameterizedTest
    @CsvSource({
            "4,   1, 4",
            "6,   1, 6",
            "8,   1, 8",
            "10,  0, 9",
            "12,  1, 12",
            "20,  1, 20",
            "100, 0, 99"
    })
    void shouldRollAllSupportedDiceTypes(int faces, int minValue, int maxValue) throws Exception {
        when(generator.nextInt(minValue, maxValue + 1)).thenReturn(minValue, maxValue);
        long total = (long) minValue + maxValue;
        assertRoll(request(group(faces, 2, 0)),
                response(result(faces, minValue + "," + maxValue, 0, total), total));
        verify(generator, times(2)).nextInt(minValue, maxValue + 1);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldPreserveZeroValuesAndZeroTotalAcrossGroups() throws Exception {
        when(generator.nextInt(0, 10)).thenReturn(0);
        when(generator.nextInt(0, 100)).thenReturn(0);
        assertRoll(request(group(10, 1, 0) + "," + group(100, 1, 0)),
                response(result(10, "0", 0, 0) + "," + result(100, "0", 0, 0), 0));
        var order = inOrder(generator);
        order.verify(generator).nextInt(0, 10);
        order.verify(generator).nextInt(0, 100);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldRollMultipleDice() throws Exception {
        when(generator.nextInt(1, 7)).thenReturn(3, 2, 5);
        assertRoll(request(group(6, 3, 0)), response(result(6, "3,2,5", 0, 10), 10));
        verify(generator, times(3)).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldRollWithPositiveModifier() throws Exception {
        when(generator.nextInt(1, 7)).thenReturn(3, 2);
        assertRoll(request(group(6, 2, 4)), response(result(6, "3,2", 4, 9), 9));
        verify(generator, times(2)).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldRollWithNegativeModifier() throws Exception {
        when(generator.nextInt(1, 7)).thenReturn(2, 3);
        assertRoll(request(group(6, 2, -8)), response(result(6, "2,3", -8, -3), -3));
        verify(generator, times(2)).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldRollMultipleGroups() throws Exception {
        when(generator.nextInt(1, 7)).thenReturn(3, 2, 5);
        when(generator.nextInt(1, 9)).thenReturn(7, 4);
        assertRoll(request(group(6, 3, 2) + "," + group(8, 2, -1)),
                response(result(6, "3,2,5", 2, 12) + "," + result(8, "7,4", -1, 10), 22));
        var order = inOrder(generator);
        order.verify(generator, times(3)).nextInt(1, 7);
        order.verify(generator, times(2)).nextInt(1, 9);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldPreserveDiceValuesOrder() throws Exception {
        when(generator.nextInt(1, 7)).thenReturn(5, 2, 5, 3);
        assertRoll(request(group(6, 4, 0)), response(result(6, "5,2,5,3", 0, 15), 15));
        verify(generator, times(4)).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldRollWithoutModifier() throws Exception {
        when(generator.nextInt(1, 7)).thenReturn(4);
        assertRoll(request("{\"faces\":6,\"quantity\":1}"),
                response(result(6, "4", 0, 4), 4));
        verify(generator).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldRollWithNullModifier() throws Exception {
        when(generator.nextInt(1, 7)).thenReturn(4);
        assertRoll(request("{\"faces\":6,\"quantity\":1,\"modifier\":null}"),
                response(result(6, "4", 0, 4), 4));
        verify(generator).nextInt(1, 7);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldReturnTotalBeyondIntegerMaxValue() throws Exception {
        when(generator.nextInt(1, 7)).thenReturn(6);
        when(generator.nextInt(1, 9)).thenReturn(8);
        assertRoll(request(group(6, 1, Integer.MAX_VALUE) + "," + group(8, 1, Integer.MAX_VALUE)),
                response(result(6, "6", Integer.MAX_VALUE, 2147483653L) + ","
                        + result(8, "8", Integer.MAX_VALUE, 2147483655L), 4294967308L));
        verify(generator).nextInt(1, 7);
        verify(generator).nextInt(1, 9);
        verifyNoMoreInteractions(generator);
    }

    @Test
    void shouldRollMaximumAllowedExpression() throws Exception {
        when(generator.nextInt(0, 100)).thenReturn(99);
        String groups = String.join(",", Collections.nCopies(20, group(100, 100, 0)));
        String values = String.join(",", Collections.nCopies(100, "99"));
        String results = String.join(",", Collections.nCopies(20, result(100, values, 0, 9900)));
        assertRoll(request(groups), response(results, 198000));
        verify(generator, times(2000)).nextInt(0, 100);
        verifyNoMoreInteractions(generator);
    }

    private void assertRoll(String body, String expected) throws Exception {
        mockMvc.perform(post(PATH).contentType(MediaType.APPLICATION_JSON)
                        .accept(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(content().json(expected, JsonCompareMode.STRICT));
    }

    private static String group(int faces, int quantity, int modifier) {
        return "{\"faces\":%d,\"quantity\":%d,\"modifier\":%d}".formatted(faces, quantity, modifier);
    }

    private static String result(int faces, String values, int modifier, long total) {
        return "{\"faces\":%d,\"values\":[%s],\"modifier\":%d,\"total\":%d}"
                .formatted(faces, values, modifier, total);
    }

    private static String request(String groups) {
        return "{\"groups\":[" + groups + "]}";
    }

    private static String response(String groups, long total) {
        return "{\"groups\":[%s],\"total\":%d}".formatted(groups, total);
    }
}
