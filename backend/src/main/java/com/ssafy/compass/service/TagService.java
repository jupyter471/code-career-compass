package com.ssafy.compass.service;

import com.ssafy.compass.controller.dto.request.TagSearchRequestDto;
import com.ssafy.compass.controller.dto.response.SaraminResponse;
import com.ssafy.compass.controller.dto.response.TagResponse;
import com.ssafy.compass.domain.IndustryCode;
import com.ssafy.compass.domain.JobCode;
import com.ssafy.compass.domain.Tag;
import com.ssafy.compass.global.exception.CompassException;
import com.ssafy.compass.global.exception.ExceptionCode;
import com.ssafy.compass.repository.JobCodeRepository;
import com.ssafy.compass.repository.TagRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class TagService {
    private final JobCodeRepository jobCodeRepository;
    private final TagRepository tagRepository;
    public TagResponse getJobKeyword(String job) {
        //Map 기반 검색
        Map<String, List<Long>> keywordMap = new HashMap<>();
        keywordMap.put("웹개발", List.of(1L,2L,3L));
        //TODO Mock 데이터 삽입
        List<Long> tagIds = keywordMap.get(job);
        if (tagIds.isEmpty()) {
            throw new CompassException(ExceptionCode.TAG_NOT_FOUND);
        }
        List<Tag> tags = new ArrayList<>();
        for (Long id : tagIds) {
            tags.add(tagRepository.findById(id).orElseThrow(() -> new CompassException(ExceptionCode.TAG_NOT_FOUND)));
        }

        return TagResponse.of(tags);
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
