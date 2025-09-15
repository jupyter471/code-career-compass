package com.ssafy.compass.global.exception.exception;

import org.springframework.http.HttpStatusCode;

public class CompassException extends RuntimeException {

    private final ExceptionCode exceptionCode;

    public CompassException(ExceptionCode exceptionCode) {
        this.exceptionCode = exceptionCode;
    }

    @Override
    public String getMessage() {
        return exceptionCode.getMessage();
    }

    public HttpStatusCode getHttpStatusCode() {
        return exceptionCode.getHttpStatus();
    }
}
