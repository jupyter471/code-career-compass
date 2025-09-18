package com.ssafy.compass.controller.dto.request;

import java.util.List;

public record TagSearchRequestDto(String industry, List<String> job, String keyword) {
}
