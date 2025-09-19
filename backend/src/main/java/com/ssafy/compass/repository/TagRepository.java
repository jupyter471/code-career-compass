package com.ssafy.compass.repository;

import com.ssafy.compass.controller.dto.TopTagProjection;
import com.ssafy.compass.domain.Tag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;


import java.util.List;
import java.util.Optional;

public interface TagRepository extends JpaRepository<Tag, Long> {
    Optional<Tag> findTagByName(String name);

    @Query(value = """
        SELECT t.id AS id,
               t.name AS name,
               COALESCE(SUM(td.post_count), 0) AS totalCount
        FROM tag t
        LEFT JOIN tag_date td
               ON td.tag_id = t.id
              AND td.year BETWEEN :startYear AND :endYear
        GROUP BY t.id, t.name
        ORDER BY totalCount DESC, t.id
        """, nativeQuery = true)
    List<TopTagProjection> findTopTagsByYearRange(
            int startYear,
            int endYear,
            Pageable pageable
    );

    @Query(value = """
        SELECT t.id AS id,
               t.name AS name,
               COALESCE(SUM(td.post_count), 0) AS totalCount
        FROM tag t
        LEFT JOIN tag_date td
               ON td.tag_id = t.id
              AND td.year = :year
        GROUP BY t.id, t.name
        ORDER BY totalCount DESC, t.id
        """, nativeQuery = true)
    List<TopTagProjection> findTopTagsByYear(int year, Pageable pageable);
}
