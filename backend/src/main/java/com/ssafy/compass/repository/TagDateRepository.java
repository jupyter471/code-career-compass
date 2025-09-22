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
        SELECT y.year AS year,
               COALESCE(td.post_count, 0) AS postCount
        FROM generate_series(:startYear, :endYear) AS y(year)
        LEFT JOIN tag_date td
               ON td.year   = y.year
              AND td.tag_id = :tagId
        ORDER BY y.year
        """, nativeQuery = true)
    List<YearCountProjection> findYearCounts(@Param("tagId") Long tagId,
                                             @Param("startYear") int startYear,
                                             @Param("endYear") int endYear);

}


