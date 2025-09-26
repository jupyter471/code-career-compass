package com.ssafy.compass.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.compass.controller.dto.RecommendResponseDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;


import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@Slf4j
public class AIService {
    private final ObjectMapper om = new ObjectMapper();
    private final RestClient rs;
    public AIService(RestClient gmsOpenAiClient) { this.rs = gmsOpenAiClient; }

    @Value("${openai.model}")
    private String model;

    @Async
    public CompletableFuture<List<RecommendResponseDto>> completion(String target) {
        String developer = """
                Do not include any explanations.
                Only return a RFC8259-compliant JSON array of exactly 3 objects with fields:
                - name: string
                - step: integer
                No markdown code fences.
                """;

        String user = target + " 를 배우고 나서 더 단단한 개발자가 되기 위해 어떤 기술스택으로 추가로 배워야하는지 3단계로 알려줘. " +
                "반드시 JSON 배열 형태로 3개 요소를 리턴하고, 각 요소는 name(string), step(integer)만 포함해.";

        Map<String, Object> body = Map.of(
                "model", model,
                "messages", List.of(
                        Map.of("role", "developer", "content", developer),
                        Map.of("role", "user", "content", user)
                )
        );

        try {
            String json = om.writeValueAsString(body);
            log.info("AI 호출 시작...");
            long startTime = System.currentTimeMillis();

            String raw = rs.post()
                    .uri("/chat/completions")
                    .body(json)
                    .exchange((req, res) -> {
                        String rsp = res.bodyTo(String.class);
                        if (res.getStatusCode().isError()) {
                            throw new RuntimeException("GW " + res.getStatusCode() + " body=" + rsp);
                        }
                        return rsp;
                    });
            // content 추출
            JsonNode root = om.readTree(raw);
            String content = root.path("choices").path(0).path("message").path("content").asText();
            long endTime = System.currentTimeMillis();
            log.info("AI 호출 종료. 소요 시간: {}ms", (endTime - startTime));

            try {
                List<RecommendResponseDto> dtoList = om.readValue(content, new TypeReference<List<RecommendResponseDto>>() {});
                return CompletableFuture.completedFuture(dtoList);
            } catch (Exception ignored) {
                String extracted = extractFirstJsonArray(content);
                if (extracted == null) throw new RuntimeException("No JSON array found in content");
                List<RecommendResponseDto> dtoList = om.readValue(content, new TypeReference<List<RecommendResponseDto>>() {});
                return CompletableFuture.completedFuture(dtoList);
            }

        } catch (Exception e) {
            throw new RuntimeException("AI completion failed", e);
        }
    }

    private static String extractFirstJsonArray(String text) {
        if (text == null) return null;
        int start = text.indexOf('[');
        int end = text.lastIndexOf(']');
        if (start >= 0 && end > start) {
            String candidate = text.substring(start, end + 1).trim();
            Pattern p = Pattern.compile("^\\s*\\[.*]\\s*$", Pattern.DOTALL);
            Matcher m = p.matcher(candidate);
            if (m.matches()) return candidate;
        }
        return null;
    }

    public String translate(String textToTranslate) {
        // React 코드에 있던 시스템 프롬프트를 그대로 가져옵니다.
        String systemPrompt = "You are an expert translator. Translate the given English text to Korean. Provide only the translated Korean text, without any additional explanations.";

        Map<String, Object> body = Map.of(
                "model", model, // application.properties (or yml) 에 설정된 모델 사용
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", textToTranslate)
                )
        );

        try {
            String json = om.writeValueAsString(body);

            String rawResponse = rs.post()
                    .uri("/chat/completions")
                    .body(json)
                    .retrieve() // exchange 대신 retrieve()를 사용하면 더 간결합니다.
                    .body(String.class);

            // 응답에서 번역된 텍스트만 추출
            JsonNode root = om.readTree(rawResponse);
            String translatedContent = root.path("choices").path(0).path("message").path("content").asText();

            if (translatedContent.isEmpty()) {
                throw new RuntimeException("AI did not return a valid translation.");
            }

            return translatedContent;

        } catch (Exception e) {
            // 실제 프로덕션에서는 로깅 라이브러리를 사용하는 것이 좋습니다. (e.g., SLF4J)
            System.err.println("AI translation failed: " + e.getMessage());
            throw new RuntimeException("AI translation failed", e);
        }
    }
}
