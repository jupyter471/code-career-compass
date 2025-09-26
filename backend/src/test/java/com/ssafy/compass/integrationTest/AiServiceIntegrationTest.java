package com.ssafy.compass.integrationTest;

import com.ssafy.compass.controller.dto.RecommendResponseDto;
import com.ssafy.compass.service.AIService;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;
import java.util.concurrent.ExecutionException;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
public class AiServiceIntegrationTest {
    @Autowired
    private AIService aiService;

    @Test
    @Tag("integration")
    @DisplayName("실제 OpenAI API를 호출하여 유효한 응답 구조를 받는다")
    void completion_IntegrationSuccess() throws ExecutionException, InterruptedException {
        String target = "Java";

        //when
        List<RecommendResponseDto> actualResponse = aiService.completion(target).get();

        //then
        Assertions.assertAll(
                () -> assertThat(actualResponse).isNotNull(),
                () -> assertThat(actualResponse).isNotEmpty(),
                () -> assertThat(actualResponse).hasSize(3)
        );

        RecommendResponseDto firstItem = actualResponse.get(0);
        Assertions.assertAll(
                () -> assertThat(firstItem.step()).isNotNull(),
                () -> assertThat(firstItem.name()).isNotBlank()
        );
    }
}
