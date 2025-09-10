package com.ssafy.compass.domain;

import jakarta.persistence.*;
import lombok.Getter;

import java.time.LocalDateTime;

@Entity
@Getter
public class Answer {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;

    private LocalDateTime createdDate;

    private int score;

    @Lob
    private String body;

    @ManyToOne
    @JoinColumn(name = "post_id")
    private Post post;

}
