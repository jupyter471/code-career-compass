package com.ssafy.compass.service;

import com.ssafy.compass.controller.dto.response.DashboardResponse;
import com.ssafy.compass.domain.Tag;
import com.ssafy.compass.domain.TagDate;
import com.ssafy.compass.repository.TagDateRepository;
import com.ssafy.compass.repository.TagRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final TagRepository tagRepository;
    private final TagDateRepository tagDateRepository;
    private static final int START_YEAR = 2020;
    private static final int END_YEAR = 2025;
    //TODO 대시보드 생성
    //TODO 대시보드 수정
    //TODO 대시보드 삭제
    //TODO 대시보드 조회
    public DashboardResponse getDashboard(Tag tag) {
        //TODO 관심도 추이, 발자취 , 인기 게시글
        //2020 ~ 2025

    }

    private Map<Integer, Integer> getTrendRate(Tag tag) {
        List<TagDate> tagDates = tagDateRepository
                .findByTagIdAndYearBetween(tag.getId(), START_YEAR, END_YEAR);

        return tagDates.stream()
                .collect(Collectors.toMap(
                        TagDate::getYear,
                        TagDate::getPostCount
                ));
    }

    private void getPopularContent(Tag tag) {

    }

}
