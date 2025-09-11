package com.ssafy.compass.service;

import com.ssafy.compass.controller.dto.request.TagSearchRequestDto;
import com.ssafy.compass.controller.dto.response.SaraminResponse;
import com.ssafy.compass.domain.IndustryCode;
import com.ssafy.compass.domain.JobCode;
import com.ssafy.compass.global.exception.exception.CompassException;
import com.ssafy.compass.global.exception.exception.ExceptionCode;
import com.ssafy.compass.repository.IndustryCodeRepository;
import com.ssafy.compass.repository.JobCodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TagService {
    private final JobCodeRepository jobCodeRepository;
    private final IndustryCodeRepository industryCodeRepository;

    public List<String> getJobKeyword(TagSearchRequestDto requestDto) {
        IndustryCode industry = industryCodeRepository.findById(requestDto.industry())
                .orElseThrow(() -> new CompassException(ExceptionCode.INDUSTRY_NOT_FOUND));

        String jobCdParam = getJobCdParam(requestDto);

        SaraminResponse response = callAPI(requestDto, industry, jobCdParam);
        return response.jobs().job().stream()
                .map(SaraminResponse.Job::position)
                .map(SaraminResponse.Position::jobCode)
                .filter(Objects::nonNull)
                .flatMap(jobCode -> jobCode.nameList().stream())
                .distinct()
                .toList();
    }

    private static SaraminResponse callAPI(TagSearchRequestDto requestDto, IndustryCode industry, String jobCdParam) {
        RestClient client = RestClient.builder()
                .defaultHeader(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE)
                .build();

        return client.get()
                .uri(uriBuilder -> uriBuilder.path("https://oapi.saramin.co.kr/job-search")
                        .queryParam("ind_cd", industry.getCode())
                        .queryParam("job_cd", jobCdParam)
                        .queryParam("keywords", requestDto.keyword())
                        .build())
                .retrieve()
                .body(SaraminResponse.class);
    }

    private String getJobCdParam(TagSearchRequestDto requestDto) {
        List<JobCode> jobCodes = requestDto.job().stream()
                .distinct()
                .map(code -> jobCodeRepository.findById(code)
                        .orElseThrow(() -> new CompassException(ExceptionCode.JOB_NOT_FOUND)))
                .toList();

        return jobCodes.stream()
                .map(JobCode::getCode)
                .map(String::valueOf)
                .collect(Collectors.joining(","));
    }


}
