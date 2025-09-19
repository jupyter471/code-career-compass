package com.ssafy.compass.controller.dto.response;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

import java.util.List;

@Getter
@RequiredArgsConstructor
public class TrendboardResponse {
    private List<TrendDto> trends;

    public static record TrendDto(long id, String name, int totalPost) {}


    public TrendboardResponse(List<TrendDto> dto) {
        this.trends = dto;
    }
}
