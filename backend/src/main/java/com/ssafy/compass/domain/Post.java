package com.ssafy.compass.domain;

import jakarta.persistence.*;
import lombok.Getter;

import java.time.LocalDateTime;

@Entity
@Getter
public class Post {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;

    private long acceptedAnswerId;

    private LocalDateTime createdDate;

    private int score;

    private int viewCount;

    public Post() {};

    @Column(columnDefinition = "text", nullable = false)
    private String body;

    @Column(length = 1024)
    private String title;

}
