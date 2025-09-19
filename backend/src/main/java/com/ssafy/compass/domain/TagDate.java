package com.ssafy.compass.domain;

import jakarta.persistence.*;
import lombok.Getter;

@Entity
@Getter
@Table(
        name = "tag_date",
        uniqueConstraints = @UniqueConstraint(name = "uq_post_year", columnNames = {"tag_id", "year"}),
        indexes = {
        @Index(name = "idx_tag_date_tag_year", columnList = "tag_id, year") // <- 복합 인덱스
    }
)
public class TagDate {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;

    @Column(nullable = false)
    private int year;

    @ManyToOne
    @JoinColumn(name = "tag_id")
    private Tag tag;

    private int postCount;
    // 임시 주석
}
