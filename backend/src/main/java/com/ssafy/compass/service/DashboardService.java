package com.ssafy.compass.service;

import com.ssafy.compass.controller.dto.RecommendResponseDto;
import com.ssafy.compass.controller.dto.request.DashboardCreateResponse;
import com.ssafy.compass.controller.dto.response.DashboardResponse;
import com.ssafy.compass.domain.*;
import com.ssafy.compass.global.exception.CompassException;
import com.ssafy.compass.global.exception.ExceptionCode;
import com.ssafy.compass.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@Transactional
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
    //TODO 대시보드 생성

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
    //TODO 대시보드 삭제

    @Transactional
    public DashboardResponse getDashboard(long tagId) {
        //2020 ~ 2025
        Tag tag = tagRepository.findById(tagId)
                .orElseThrow(() -> new CompassException(ExceptionCode.TAG_NOT_FOUND));

        List<DashboardResponse.InterestTrend> trends = getInterestTrends(tag.getId());
        Post topPost = getTopPost(tag.getId());
        Answer topAnswer = getTopAnswer(topPost);

        //TODO 발자취
        List<RecommendResponseDto> responseDtos = aiService.completion(tag.getName());
        List<String> footPrint = responseDtos.stream()
                .map(dto -> dto.name())
                .toList();
        return DashboardResponse.of(trends, footPrint, topPost, topAnswer);

    }

    public List<DashboardResponse.InterestTrend> getInterestTrends(Long tagId) {
        return tagDateRepository.findYearCounts(tagId, START_YEAR, END_YEAR)
                .stream()
                .map(p -> new DashboardResponse.InterestTrend(p.getYear(), p.getPostCount()))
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
