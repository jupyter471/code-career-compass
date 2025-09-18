package com.ssafy.compass.repository;

import com.ssafy.compass.domain.Answer;
import com.ssafy.compass.domain.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AnswerRepository extends JpaRepository<Answer, Long> {
    Answer findByPost(Post post);
}
