package com.ssafy.compass.service;

import com.ssafy.compass.controller.dto.request.LoginRequest;
import com.ssafy.compass.controller.dto.request.RegisterRequest;
import com.ssafy.compass.domain.Member;
import com.ssafy.compass.global.auth.JwtProvider;
import com.ssafy.compass.global.exception.CompassException;
import com.ssafy.compass.global.exception.ExceptionCode;
import com.ssafy.compass.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MemberService {
    private final MemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtProvider jwtProvider;

    public void register(RegisterRequest request) {
        if (memberRepository.existsMemberByEmail(request.email())) {
            throw new CompassException(ExceptionCode.MEMBER_EMAIL_DUPLICATE);
        }

        Member member = request.toEntity(passwordEncoder.encode(request.password()));

        memberRepository.save(member);
    }

    public String login(LoginRequest request) {
        Member member = memberRepository.findMemberByEmail(request.email()).orElseThrow(
                () -> new CompassException(ExceptionCode.MEMBER_NOT_FOUND));

        if (!passwordEncoder.matches(request.password(), member.getPassword())) {
            throw new CompassException(ExceptionCode.MEMBER_PASSWORD_INCORRECT);
        }

        String accessToken = jwtProvider.createAccessToken(member.getId());
        return accessToken;
    }

}
