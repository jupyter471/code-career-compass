package com.ssafy.compass.domain;

import jakarta.persistence.*;
import lombok.Getter;

@Entity
@Getter
@Table(
        name = "tag_date",
        uniqueConstraints = @UniqueConstraint(name = "uq_post_year", columnNames = {"tag_id", "year"})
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
