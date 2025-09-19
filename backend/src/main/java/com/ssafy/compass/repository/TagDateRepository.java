package com.ssafy.compass.repository;

import com.ssafy.compass.controller.dto.YearCountProjection;
import com.ssafy.compass.domain.TagDate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TagDateRepository extends JpaRepository<TagDate, Long> {
    @Query(value = """
        SELECT t.id AS id,
               t.name AS name,
               COALESCE(SUM(td.post_count), 0) AS total_count
        FROM tag t
        LEFT JOIN tag_date td
               ON td.tag_id = t.id
              AND td.year BETWEEN :startYear AND :endYear
        GROUP BY t.id, t.name
        ORDER BY total_count DESC, t.id
        """,
            nativeQuery = true)
    List<YearCountProjection> findYearCounts(@Param("tagId") Long tagId,
                                             @Param("startYear") int startYear,
                                             @Param("endYear") int endYear);

}


