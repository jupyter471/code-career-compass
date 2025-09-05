package com.ssafy.compass.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class MemberTagId implements Serializable {
    @Column(name = "tag_id")
    Long tagId;

    @Column(name = "member_id")
    private Long memberId;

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
