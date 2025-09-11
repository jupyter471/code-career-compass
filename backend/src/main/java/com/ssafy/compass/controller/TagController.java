package com.ssafy.compass.controller;

import com.ssafy.compass.controller.dto.request.TagSearchRequestDto;
import com.ssafy.compass.controller.dto.response.TagResponse;
import com.ssafy.compass.service.TagService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/tags")
@RequiredArgsConstructor
public class TagController {

    //TODO 요청기반 태그 키워크 리스트 반환

    private final TagService tagService;

    //TODO 사람인 API 승인 후 구현 예정
}
