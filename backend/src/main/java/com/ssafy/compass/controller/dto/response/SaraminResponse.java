package com.ssafy.compass.controller.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.Arrays;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record SaraminResponse(
        @JsonProperty("jobs") Jobs jobs
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Jobs(
            @JsonProperty("job") List<Job> job
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Job(
            @JsonProperty("position") Position position
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Position(
            @JsonProperty("job-code") JobCode jobCode
    ) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record JobCode(
            @JsonProperty("code") String code,     // 속성 값: "2072,2093,2106,2107"
            @JsonProperty("") String names         // 태그 텍스트: "게임개발,기술지원,네트워크"
    ) {

        public List<String> nameList() {
            if (names == null || names.isBlank()) return List.of();
            return Arrays.stream(names.split(","))
                    .map(String::trim)
                    .toList();
        }
    }
}
