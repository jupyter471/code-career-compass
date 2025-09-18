package com.ssafy.compass.repository;

import com.ssafy.compass.domain.Post;
import com.ssafy.compass.domain.TagAndPost;
import com.ssafy.compass.domain.TagAndPostId;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TagAndPostRepository extends JpaRepository<TagAndPost, TagAndPostId> {

    @Query("""
        select tap.post
        from TagAndPost tap
        where tap.tag.id = :tagId
        order by tap.post.score desc
    """)
    List<Post> findTopPostByTagId(Long tagId, Pageable pageable);
}
