package com.ssafy.compass.controller;

import com.ssafy.compass.controller.dto.response.TrendboardResponse;
import com.ssafy.compass.service.TrendboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/boards")
public class BoardController {
    private final TrendboardService trendboardService;

    @GetMapping
    public ResponseEntity<TrendboardResponse> getTrend(@RequestParam String type, @RequestParam(required = false) Integer year) {
        if (type.equals("all"))
            return ResponseEntity.ok().body(new TrendboardResponse(trendboardService.getAllTrendTag()));
        else {
            return ResponseEntity.ok().body(new TrendboardResponse(trendboardService.getYearTrendTag(year)));
        }
    }
}
