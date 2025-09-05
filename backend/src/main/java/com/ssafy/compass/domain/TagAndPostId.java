package com.ssafy.compass.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class TagAndPostId implements Serializable {
    @Column(name = "tag_id")
    private Long tagId;
    @Column(name = "post_id")
    private Long postId;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        TagAndPostId that = (TagAndPostId) o;
        return Objects.equals(tagId, that.tagId) && Objects.equals(postId, that.postId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(tagId, postId);
    }
}
