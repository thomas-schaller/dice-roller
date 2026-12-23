package fr.schaller.diceroller.bootstrap;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Set;
import java.util.HashSet;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(
        classes = DiceRollerApplication.class,
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        useMainMethod = SpringBootTest.UseMainMethod.ALWAYS
)
class DiceRollerApplicationHttpTest {

    @LocalServerPort
    private int port;

    private final JsonMapper jsonMapper = JsonMapper.builder().build();

    @Test
    void shouldRollSingleDice() throws Exception {
        var result = roll("""
                {"groups":[{"faces":6,"quantity":1,"modifier":0}]}
                """);
        assertEquals(1, result.get("groups").size());
        assertEquals(assertGroup(result.get("groups").get(0), 6, 1, 0),
                result.get("total").asLong());
    }

    @Test
    void shouldRollMultipleDice() throws Exception {
        var result = roll("""
                {"groups":[{"faces":6,"quantity":3,"modifier":2}]}
                """);
        assertEquals(1, result.get("groups").size());
        assertEquals(assertGroup(result.get("groups").get(0), 6, 3, 2),
                result.get("total").asLong());
    }

    @Test
    void shouldRollMultipleGroups() throws Exception {
        var result = roll("""
                {"groups":[{"faces":6,"quantity":3,"modifier":2},
                           {"faces":8,"quantity":2,"modifier":-1}]}
                """);
        var groups = result.get("groups");
        assertEquals(2, groups.size());
        long first = assertGroup(groups.get(0), 6, 3, 2);
        long second = assertGroup(groups.get(1), 8, 2, -1);
        assertEquals(first + second, result.get("total").asLong());
    }

    @ParameterizedTest
    @CsvSource({"10, 0, 9", "100, 0, 99"})
    void shouldRollZeroBasedDice(int faces, int minValue, int maxValue) throws Exception {
        var result = roll("""
                {"groups":[{"faces":%d,"quantity":100,"modifier":-2}]}
                """.formatted(faces));
        assertEquals(1, result.get("groups").size());
        assertEquals(assertGroup(result.get("groups").get(0), faces, 100, -2,
                        minValue, maxValue),
                result.get("total").asLong());
    }

    @Test
    void shouldDefaultMissingModifierToZero() throws Exception {
        var result = roll("""
                {"groups":[{"faces":6,"quantity":2}]}
                """);
        assertEquals(1, result.get("groups").size());
        assertEquals(assertGroup(result.get("groups").get(0), 6, 2, 0),
                result.get("total").asLong());
    }

    @Test
    void shouldRejectUnsupportedDiceType() throws Exception {
        assertBadRequest("""
                {"groups":[{"faces":7,"quantity":1}]}
                """, "Nombre de faces de dé non supporté: 7");
    }

    @Test
    void shouldRejectInvalidQuantity() throws Exception {
        assertBadRequest("""
                {"groups":[{"faces":6,"quantity":0}]}
                """, "La quantité doit être comprise entre 1 et 100");
    }

    @Test
    void shouldRejectMalformedJson() throws Exception {
        assertBadRequest("{", "Le corps de la requête est absent ou invalide.");
    }

    @Test
    void shouldRejectUnsupportedHttpMethod() throws Exception {
        var response = send("GET", "application/json", "");
        assertEquals(405, response.statusCode());
    }

    @Test
    void shouldRejectUnsupportedContentType() throws Exception {
        var response = send("POST", "text/plain", "not JSON");
        assertEquals(415, response.statusCode());
    }

    private JsonNode roll(String body) throws Exception {
        var response = send("POST", "application/json", body);
        assertEquals(200, response.statusCode(), response.body());
        assertMediaType(response, "application/json");
        var result = jsonMapper.readTree(response.body());
        assertFields(result, Set.of("groups", "total"));
        assertTrue(result.get("groups").isArray());
        assertTrue(result.get("total").isIntegralNumber());
        return result;
    }

    private long assertGroup(JsonNode group, int faces, int quantity, int modifier) {
        return assertGroup(group, faces, quantity, modifier, 1, faces);
    }

    private long assertGroup(JsonNode group, int faces, int quantity, int modifier,
                             int minValue, int maxValue) {
        assertFields(group, Set.of("faces", "values", "modifier", "total"));
        assertTrue(group.get("faces").isIntegralNumber());
        assertTrue(group.get("modifier").isIntegralNumber());
        assertTrue(group.get("total").isIntegralNumber());
        assertEquals(faces, group.get("faces").asInt());
        assertEquals(modifier, group.get("modifier").asInt());
        var values = group.get("values");
        assertTrue(values.isArray());
        assertEquals(quantity, values.size());
        long total = modifier;
        for (var value : values) {
            assertTrue(value.isIntegralNumber());
            long rolled = value.asLong();
            assertTrue(rolled >= minValue && rolled <= maxValue, "Invalid die value: " + rolled);
            total += rolled;
        }
        assertEquals(total, group.get("total").asLong());
        return total;
    }

    private void assertFields(JsonNode node, Set<String> expected) {
        assertTrue(node.isObject());
        Set<String> actual = new HashSet<>();
        node.propertyNames().forEach(actual::add);
        assertEquals(expected, actual);
    }

    private void assertBadRequest(String body, String detail) throws Exception {
        var response = send("POST", "application/json", body);
        assertEquals(400, response.statusCode(), response.body());
        assertMediaType(response, "application/problem+json");
        var problem = jsonMapper.readTree(response.body());
        assertEquals(400, problem.get("status").asInt());
        assertEquals("Bad Request", problem.get("title").asText());
        assertEquals(detail, problem.get("detail").asText());
    }

    private void assertMediaType(HttpResponse<String> response, String expected) {
        String actual = response.headers().firstValue("Content-Type").orElseThrow();
        assertEquals(expected, actual.split(";", 2)[0].trim());
    }

    private HttpResponse<String> send(String method, String contentType, String body)
            throws Exception {
        var request = HttpRequest.newBuilder()
                .uri(URI.create("http://localhost:" + port + "/api/v1/rolls"))
                .timeout(Duration.ofSeconds(10))
                .header("Content-Type", contentType)
                .header("Accept", "application/json, application/problem+json")
                .method(method, method.equals("GET")
                        ? HttpRequest.BodyPublishers.noBody()
                        : HttpRequest.BodyPublishers.ofString(body))
                .build();
        try (var client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5)).build()) {
            return client.send(request, HttpResponse.BodyHandlers.ofString());
        }
    }
}
