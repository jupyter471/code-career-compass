package com.ssafy.compass.global.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ExceptionCode {
    MEMBER_NOT_FOUND(HttpStatus.BAD_REQUEST, "유저를 찾을 수 없습니다"),
    MEMBER_EMAIL_DUPLICATE(HttpStatus.BAD_REQUEST, "이미 존재하는 이메일 주소입니다"),
    MEMBER_PASSWORD_INCORRECT(HttpStatus.BAD_REQUEST, "비밀번호가 틀렸습니다."),
    MEMBER_PROVIDER_INVALID(HttpStatus.BAD_REQUEST, "비밀번호 변경이 불가능한 유저 타입입니다."),

    // 코드 관련
    INDUSTRY_NOT_FOUND(HttpStatus.BAD_REQUEST, "일치하는 산업코드가 없습니다."),
    JOB_NOT_FOUND(HttpStatus.BAD_REQUEST, "일치하는 직무코드가 없습니다."),


    //Tag 관련
    TAG_NOT_FOUND(HttpStatus.BAD_REQUEST, "해당하는 태그를 찾을 수 없습니다"),

    ;

    private final HttpStatus httpStatus;
    private final String message;
    ExceptionCode(HttpStatus httpStatus, String message) {
        this.httpStatus = httpStatus;
        this.message = message;
    }
}
