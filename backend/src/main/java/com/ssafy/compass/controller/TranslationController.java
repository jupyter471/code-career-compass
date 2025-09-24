package com.ssafy.compass.controller;

import com.ssafy.compass.controller.dto.request.TranslateRequestDto;
import com.ssafy.compass.controller.dto.response.TranslateResponseDto;
import com.ssafy.compass.service.AIService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api") // 공통 경로 설정
public class TranslationController {

    private final AIService aiService;

    @PostMapping("/translate")
    public ResponseEntity<TranslateResponseDto> translateText(@RequestBody TranslateRequestDto requestDto) {
        String translatedText = aiService.translate(requestDto.text());
        TranslateResponseDto responseDto = new TranslateResponseDto(translatedText);
        return ResponseEntity.ok(responseDto);
    }
}