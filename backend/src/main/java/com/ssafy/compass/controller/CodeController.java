package com.ssafy.compass.controller;

import com.ssafy.compass.controller.dto.response.IndustryCodeResponse;
import com.ssafy.compass.controller.dto.response.JobCodeResponse;
import com.ssafy.compass.service.CodeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/codes")
@RequiredArgsConstructor
public class CodeController {

    private final CodeService codeService;

    @GetMapping("/job")
    public ResponseEntity<JobCodeResponse> getJobCode() {
        return ResponseEntity.ok(new JobCodeResponse(codeService.getAllJobCode()));
    }
    @GetMapping("/industry")
    public ResponseEntity<IndustryCodeResponse> getIndustryCode() {
        return ResponseEntity.ok(new IndustryCodeResponse(codeService.getAllIndustryCode()));
    }
}
