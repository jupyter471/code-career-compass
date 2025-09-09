package com.ssafy.compass.global.exception.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ExceptionCode {
    USER_NOT_FOUND(HttpStatus.BAD_REQUEST, "유저를 찾을 수 없습니다"),
    USER_EMAIL_DUPLICATE(HttpStatus.BAD_REQUEST, "이미 존재하는 이메일 주소입니다"),
    USER_PASSWORD_INCORRECT(HttpStatus.BAD_REQUEST, "비밀번호가 틀렸습니다."),
    USER_NICKNAME_DUPLICATE(HttpStatus.BAD_REQUEST, "이미 존재하는 닉네임입니다"),

    // 코드 관련
    INDUSTRY_NOT_FOUND(HttpStatus.BAD_REQUEST, "일치하는 산업코드가 없습니다."),
    JOB_NOT_FOUND(HttpStatus.BAD_REQUEST, "일치하는 직무코드가 없습니다."),

    ;

    private final HttpStatus httpStatus;
    private final String message;
    ExceptionCode(HttpStatus httpStatus, String message) {
        this.httpStatus = httpStatus;
        this.message = message;
    }
}
