package com.ssafy.compass.repository;

import com.ssafy.compass.domain.IndustryCode;
import com.ssafy.compass.domain.JobCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface IndustryCodeRepository extends JpaRepository<IndustryCode, String> {
}
