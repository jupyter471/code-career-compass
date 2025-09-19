package com.ssafy.compass.controller;

import com.ssafy.compass.controller.dto.request.DashboardCreateResponse;
import com.ssafy.compass.controller.dto.request.DashboardRequest;
import com.ssafy.compass.controller.dto.response.DashboardResponse;
import com.ssafy.compass.controller.dto.response.TagResponse;
import com.ssafy.compass.global.auth.CustomUserPrincipal;
import com.ssafy.compass.service.DashboardService;
import com.ssafy.compass.service.MemberTagService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/dashboards")
public class DashboardController {

    private final DashboardService dashboardService;
    private final MemberTagService memberTagService;
    @PostMapping
    public ResponseEntity<List<DashboardCreateResponse>> postDashboard(@AuthenticationPrincipal CustomUserPrincipal principal,
                                                                       @RequestBody DashboardRequest request) {
        return ResponseEntity.ok().body(dashboardService.createDashboard(principal.getId(), request.tags()));
    }
    //TODO 대시보드 수정
    //TODO 대시보드 삭제
    @GetMapping("/{tagId}")
    public ResponseEntity<DashboardResponse> getDashboard(@PathVariable Long tagId) {
        return ResponseEntity.ok().body(dashboardService.getDashboard(tagId));
    }

    @GetMapping("/my")
    public ResponseEntity<TagResponse> getMyDashboard(@AuthenticationPrincipal CustomUserPrincipal principal) {
        return ResponseEntity.ok().body(memberTagService.getMyDashboard(principal.getId()));
    }

}
