package com.ssafy.compass.service;

import com.ssafy.compass.controller.dto.RecommendResponseDto;
import com.ssafy.compass.controller.dto.request.DashboardCreateResponse;
import com.ssafy.compass.controller.dto.response.DashboardResponse;
import com.ssafy.compass.domain.*;
import com.ssafy.compass.global.exception.CompassException;
import com.ssafy.compass.global.exception.ExceptionCode;
import com.ssafy.compass.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;

@Service
@Transactional
@Slf4j
@RequiredArgsConstructor
public class DashboardService {
    private final MemberRepository memberRepository;
    private final TagRepository tagRepository;
    private final TagDateRepository tagDateRepository;
    private final TagAndPostRepository tagAndPostRepository;
    private final AnswerRepository answerRepository;
    private final MemberTagRepository memberTagRepository;

    private final AIService aiService;
    private static final int START_YEAR = 2020;
    private static final int END_YEAR = 2025;

    public List<DashboardCreateResponse> createDashboard(long memberId, List<String> tags) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new CompassException(ExceptionCode.MEMBER_NOT_FOUND));

        List<MemberTag> memberTags = new ArrayList<>();
        List<DashboardCreateResponse> responses = new ArrayList<>();
        for (String tagName : tags) {
            Tag tag = tagRepository.findTagByName(tagName)
                    .orElseThrow(() -> new CompassException(ExceptionCode.TAG_NOT_FOUND));
            if (!memberTagRepository.existsByMemberAndTag(member, tag)) {
                memberTags.add(new MemberTag(member,tag));
            }
            responses.add(new DashboardCreateResponse(tag.getId(), tag.getName()));
        }
        memberTagRepository.saveAll(memberTags);
        return responses;
    }
    @Transactional
    @Cacheable(value = "dashboard", key = "#tagId")
    public DashboardResponse getDashboard(long tagId) {
        log.info("캐시되지 않은 태그 조회 : {}", tagId);
        Tag tag = tagRepository.findById(tagId)
                .orElseThrow(() -> new CompassException(ExceptionCode.TAG_NOT_FOUND));

        //별도의 쓰레드로 작업 실행
        CompletableFuture<List<DashboardResponse.InterestTrend>> trendsFuture = getInterestTrends(tag.getId());
        CompletableFuture<List<RecommendResponseDto>> footPrintFuture = aiService.completion(tag.getName());

        CompletableFuture.allOf(trendsFuture, footPrintFuture).join();

        Post topPost = getTopPost(tag.getId());
        Answer topAnswer = getTopAnswer(topPost);

        try {
            List<DashboardResponse.InterestTrend> trends = trendsFuture.get();
            List<String> footPrint = footPrintFuture.get().stream()
                    .map(dto -> dto.name())
                    .toList();
            return DashboardResponse.of(trends, footPrint, topPost, topAnswer);
        } catch (Exception e) {
            throw new RuntimeException("비동기 작업 처리 중 오류 발생", e);
        }
    }

    public CompletableFuture<List<DashboardResponse.InterestTrend>> getInterestTrends(Long tagId) {
        log.info("trend 조회 시작");
        long startTime = System.currentTimeMillis();
        var result = tagDateRepository.findYearCounts(tagId, START_YEAR, END_YEAR)
                .stream()
                .map(p -> new DashboardResponse.InterestTrend(p.getYear(), p.getPostCount()))
                .toList();

        long endTime = System.currentTimeMillis();
        log.info("소요 시간: {}ms", (endTime - startTime));
        return CompletableFuture.completedFuture(result);
    }

    private Post getTopPost(Long tagId) {
        return (Post) tagAndPostRepository.findTopPostByTagId(tagId, PageRequest.of(0,1))
                .stream()
                .findFirst()
                .orElse(null);
    }

    private Answer getTopAnswer(Post post) {
        if (post.getAcceptedAnswerId() == null) {
            return null;
        }
        return answerRepository.findById(post.getAcceptedAnswerId()).orElse(null);
    }

}
