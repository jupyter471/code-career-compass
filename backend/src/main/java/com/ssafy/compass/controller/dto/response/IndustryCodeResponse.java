package com.ssafy.compass.controller.dto.response;

import com.ssafy.compass.domain.IndustryCode;
import lombok.Getter;

import java.util.List;

@Getter
public class IndustryCodeResponse {

    private final List<String> industry;
    public IndustryCodeResponse(List<IndustryCode> codes) {
        this.industry = codes.stream()
                .map(IndustryCode::getName)
                .toList();
    }
}
