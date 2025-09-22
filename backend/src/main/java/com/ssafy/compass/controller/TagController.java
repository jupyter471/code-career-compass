package com.ssafy.compass.controller;

import com.ssafy.compass.controller.dto.response.TagResponse;
import com.ssafy.compass.service.TagService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/tags")
@RequiredArgsConstructor
public class TagController {

    //TODO 요청기반 태그 키워크 리스트 반환

    private final TagService tagService;

    @GetMapping
    public ResponseEntity<TagResponse> getTag(@RequestParam("industry-code") int industryCode, @RequestParam("job") List<String> job) {
        return ResponseEntity.ok().body(tagService.getJobKeyword(job));
    }

}
