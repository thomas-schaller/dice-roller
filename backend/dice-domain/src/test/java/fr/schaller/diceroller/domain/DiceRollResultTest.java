package fr.schaller.diceroller.domain;

import org.junit.jupiter.api.Test;

import java.util.ArrayList;

import static org.junit.jupiter.api.Assertions.assertThrows;

public class DiceRollResultTest {

    @Test
    void shouldRejectNullArray() {
        assertThrows(
                NullPointerException.class,
                () -> new DiceRollResult(null)
        );
    }

    @Test
    void shouldRejectEmptyArray() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new DiceRollResult(new ArrayList<>())
        );
    }

}

