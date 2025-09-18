package com.ssafy.compass.repository;

import com.ssafy.compass.domain.MemberTag;
import com.ssafy.compass.domain.MemberTagId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MemberTagRepository extends JpaRepository<MemberTag, MemberTagId> {
}
