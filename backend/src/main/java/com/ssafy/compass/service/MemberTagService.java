package com.ssafy.compass.service;

import com.ssafy.compass.controller.dto.response.TagResponse;
import com.ssafy.compass.domain.Member;
import com.ssafy.compass.domain.Tag;
import com.ssafy.compass.global.exception.CompassException;
import com.ssafy.compass.global.exception.ExceptionCode;
import com.ssafy.compass.repository.MemberRepository;
import com.ssafy.compass.repository.MemberTagRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MemberTagService {
    private final MemberRepository memberRepository;
    private final MemberTagRepository memberTagRepository;

    @Transactional(readOnly = true)
    public TagResponse getMyDashboard(long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new CompassException(ExceptionCode.MEMBER_NOT_FOUND));

        List<Tag> tags = memberTagRepository.findAllByMember(member).stream()
                .map(t -> t.getTag())
                .toList();

        return new TagResponse(tags.stream()
                .map(t -> new TagResponse.TagInfo(t.getId(), t.getName()))
                .toList());
    }
}
