package com.ssafy.compass.global.exception;

public record ExceptionResponse(String httpMethod, String path, String message) {
}
