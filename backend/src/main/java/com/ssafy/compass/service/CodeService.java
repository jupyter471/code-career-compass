package com.ssafy.compass.service;

import com.ssafy.compass.controller.dto.response.IndustryCodeResponse;
import com.ssafy.compass.domain.IndustryCode;
import com.ssafy.compass.domain.JobCode;
import com.ssafy.compass.repository.IndustryCodeRepository;
import com.ssafy.compass.repository.JobCodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CodeService {
    private final JobCodeRepository jobCodeRepository;
    private final IndustryCodeRepository industryCodeRepository;

    public List<JobCode> getAllJobCode() {
        return jobCodeRepository.findAll().stream().toList();
    }

    public List<IndustryCode> getAllIndustryCode() {
        return industryCodeRepository.findAll().stream().toList();
    }
}
