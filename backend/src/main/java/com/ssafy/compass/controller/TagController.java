package com.ssafy.compass.controller;

import com.ssafy.compass.controller.dto.RecommendResponseDto;
import com.ssafy.compass.controller.dto.response.TagResponse;
import com.ssafy.compass.service.AIService;
import com.ssafy.compass.service.TagService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.concurrent.ExecutionException;

@Slf4j
@RestController
@RequestMapping("/api/tags")
@RequiredArgsConstructor
public class TagController {

    private final TagService tagService;
    private final AIService aiService;
    @GetMapping("/ai")
    public ResponseEntity<List<RecommendResponseDto>> getAI() throws ExecutionException, InterruptedException {
        return ResponseEntity.ok().body(aiService.completion("Java").get());

    }


    @GetMapping
    public ResponseEntity<TagResponse> getTag(@RequestParam("industry-code") int industryCode, @RequestParam("job") List<String> job) {
        return ResponseEntity.ok().body(tagService.getJobKeyword(job));
    }
}
