package com.ssafy.compass.controller;

import com.ssafy.compass.controller.dto.response.DashboardResponse;
import com.ssafy.compass.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/dashboards")
public class DashboardController {

    private final DashboardService dashboardService;

    //TODO 대시보드 생성
    //TODO 대시보드 수정
    //TODO 대시보드 삭제
    //TODO 대시보드 조회
    @GetMapping("/{tagId}")
    public ResponseEntity<DashboardResponse> getDashboard(@PathVariable Long tagId) {
        return ResponseEntity.ok().body(dashboardService.getDashboard(tagId));
    }

}
