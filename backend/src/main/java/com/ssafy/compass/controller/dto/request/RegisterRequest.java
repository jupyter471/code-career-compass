package com.ssafy.compass.controller.dto.request;

import com.ssafy.compass.domain.Member;

public record RegisterRequest(String name, String password, String email) {

    public Member toEntity(String encodedPassword) {
        return Member.builder()
                .email(email)
                .password(encodedPassword)
                .name(name)
                .build();
    }
}
