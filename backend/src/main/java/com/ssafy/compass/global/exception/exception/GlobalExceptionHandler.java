package com.ssafy.compass.global.exception.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(CompassException.class)
    public ResponseEntity<ExceptionResponse> handleCustomException(CompassException exception,
                                                                   HttpServletRequest request) {
        ExceptionResponse response = new ExceptionResponse(
                request.getMethod(),
                request.getRequestURI(),
                exception.getMessage());

        return ResponseEntity.status(exception.getHttpStatusCode()).body(response);
    }
}
