package com.ssafy.compass.domain;

import jakarta.persistence.*;
import lombok.Getter;

@Entity
@Getter
public class TagAndPost {
    @EmbeddedId
    private TagAndPostId id;

    @MapsId("tagId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tag_id")
    private Tag tag;

    @MapsId("postId")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "post_id")
    private Post post;
}
