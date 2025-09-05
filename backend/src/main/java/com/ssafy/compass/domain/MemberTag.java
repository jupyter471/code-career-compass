package com.ssafy.compass.domain;

import jakarta.persistence.*;
import lombok.Getter;

@Entity
@Getter
public class MemberTag {
    @EmbeddedId
    private MemberTagId id;

    @MapsId("tagId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tag_id")
    private Tag tag;

    @MapsId("memberId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "member_id")
    private Member member;
}
