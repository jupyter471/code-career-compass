package com.ssafy.compass.controller;

import com.ssafy.compass.controller.dto.request.LoginRequest;
import com.ssafy.compass.controller.dto.request.RegisterRequest;
import com.ssafy.compass.controller.dto.response.LoginResponse;
import com.ssafy.compass.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/members")
public class MemberController {
    private final MemberService memberService;

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody RegisterRequest request) {
        memberService.register(request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        String response = memberService.login(request);
        return ResponseEntity.ok().body(new LoginResponse(response));
    }
}
