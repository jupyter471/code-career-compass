package com.ssafy.compass.controller.dto.response;

import com.ssafy.compass.domain.IndustryCode;
import com.ssafy.compass.domain.JobCode;
import lombok.Getter;

import java.util.List;

@Getter
public class IndustryCodeResponse {

    private final List<String> industryCode;
    public IndustryCodeResponse(List<IndustryCode> codes) {
        this.industryCode = codes.stream()
                .map(IndustryCode::getName) // JobCode 엔티티의 name 필드 추출
                .toList();
    }
}
