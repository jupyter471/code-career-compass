package com.ssafy.compass.repository;

import com.ssafy.compass.domain.JobCode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface JobCodeRepository extends JpaRepository<JobCode, String> {
}
