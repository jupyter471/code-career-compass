package com.ssafy.compass.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;

import java.io.Serializable;
import java.util.Objects;

@Embeddable
@NoArgsConstructor
public class MemberTagId implements Serializable {
    @Column(name = "tag_id")
    Long tagId;

    @Column(name = "member_id")
    private Long memberId;

    public MemberTagId(long tagId, long memberId) {
        this.tagId = tagId;
        this.memberId = memberId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        MemberTagId that = (MemberTagId) o;
        return Objects.equals(tagId, that.tagId) && Objects.equals(memberId, that.memberId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(tagId, memberId);
    }
}
