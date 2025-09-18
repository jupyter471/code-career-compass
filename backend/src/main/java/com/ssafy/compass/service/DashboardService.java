package com.ssafy.compass.service;

import com.ssafy.compass.controller.dto.response.DashboardResponse;
import com.ssafy.compass.domain.Answer;
import com.ssafy.compass.domain.Post;
import com.ssafy.compass.domain.Tag;
import com.ssafy.compass.domain.TagDate;
import com.ssafy.compass.global.exception.CompassException;
import com.ssafy.compass.global.exception.ExceptionCode;
import com.ssafy.compass.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final TagRepository tagRepository;
    private final TagDateRepository tagDateRepository;
    private final TagAndPostRepository tagAndPostRepository;
    private final PostRepository postRepository;
    private final AnswerRepository answerRepository;
    private static final int START_YEAR = 2020;
    private static final int END_YEAR = 2025;
    //TODO 대시보드 생성
    //TODO 대시보드 수정
    //TODO 대시보드 삭제
    //TODO 대시보드 조회
    public DashboardResponse getDashboard(long tagId) {
        //TODO 관심도 추이, 발자취 , 인기 게시글
        //2020 ~ 2025
        Tag tag = tagRepository.findById(tagId)
                .orElseThrow(() -> new CompassException(ExceptionCode.TAG_NOT_FOUND));

        List<DashboardResponse.InterestTrend> trends = getInterestTrends(tag.getId());
        Post topPost = getTopPost(tag.getId());
        Answer topAnswer = getTopAnswer(topPost);
        return DashboardResponse.of(trends, null, topPost, topAnswer);

    }

    public List<DashboardResponse.InterestTrend> getInterestTrends(Long tagId) {
        return tagDateRepository.findYearCounts(tagId, START_YEAR, END_YEAR)
                .stream()
                .map(p -> new DashboardResponse.InterestTrend(p.getYear(), p.getPostCount())) // rate = postCount
                .toList();
    }

    private Post getTopPost(Long tagId) {
        return (Post) tagAndPostRepository.findTopPostByTagId(tagId, PageRequest.of(0,1))
                .stream()
                .findFirst()
                .orElse(null);
    }

    private Answer getTopAnswer(Post post) {
        return answerRepository.findById(post.getAcceptedAnswerId()).orElseThrow(null);
    }

}
