package com.ssafy.compass.controller.dto.response;

import com.ssafy.compass.domain.JobCode;
import com.ssafy.compass.repository.JobCodeRepository;
import lombok.Getter;

import java.util.List;

@Getter
public class JobCodeResponse {

    private final List<String> jobCode;
    public JobCodeResponse(List<JobCode> codes) {
        this.jobCode = codes.stream()
                        .map(JobCode::getName) // JobCode 엔티티의 name 필드 추출
                        .toList();
    }
}
