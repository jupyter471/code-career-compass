package com.ssafy.compass.service;

import com.ssafy.compass.controller.dto.TopTagProjection;
import com.ssafy.compass.controller.dto.response.TrendboardResponse;
import com.ssafy.compass.repository.TagRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class TrendboardService {
    private final TagRepository tagRepository;

    private static int START_YEAR = 2021;
    private static int END_YEAR = 2025;

    @Transactional(readOnly = true)
    public List<TrendboardResponse.TrendDto> getAllTrendTag() {
        var pageable = PageRequest.of(0,10);
        List<TopTagProjection> results = tagRepository.findTopTagsByYearRange(START_YEAR, END_YEAR, pageable);

        return results.stream()
                .map(r -> new TrendboardResponse.TrendDto(r.getId(), r.getName(), r.getTotalCount()))
                .toList();
    }


    @Transactional(readOnly = true)
    public List<TrendboardResponse.TrendDto> getYearTrendTag(int year) {
        var pageable = PageRequest.of(0,10);
        List<TopTagProjection> results = tagRepository.findTopTagsByYear(year, pageable);
        return results.stream()
                .map(r -> new TrendboardResponse.TrendDto(r.getId(), r.getName(), r.getTotalCount()))
                .toList();
    }
}
