package fr.schaller.diceroller.rest.exception;

import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;

public class RestExceptionHandler {

    public ProblemDetail handleIllegalArgumentException(IllegalArgumentException exception) {
        throw new UnsupportedOperationException("Not implemented yet");
    }

    public ProblemDetail handleHttpMessageNotReadableException(HttpMessageNotReadableException exception) {
        throw new UnsupportedOperationException("Not implemented yet");
    }
}
