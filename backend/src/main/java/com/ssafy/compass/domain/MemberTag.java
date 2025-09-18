package com.ssafy.compass.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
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

    public MemberTag(Member member, Tag tag) {
        this.id = new MemberTagId(member.getId(), tag.getId());
        this.member = member;
        this.tag = tag;
    }
}
