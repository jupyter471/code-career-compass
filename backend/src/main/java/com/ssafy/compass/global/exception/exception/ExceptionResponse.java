package com.ssafy.compass.global.exception.exception;

public record ExceptionResponse(String httpMethod, String path, String message) {
}
