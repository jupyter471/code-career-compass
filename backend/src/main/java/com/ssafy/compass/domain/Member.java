package com.ssafy.compass.domain;

import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Getter
@NoArgsConstructor
public class Member {
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "member_id_seq_generator")
    @SequenceGenerator(name = "member_id_seq_generator", sequenceName = "member_id_seq", allocationSize = 1)
    private long id;

    private String email;

    private String password;

    private String name;

    @Builder
    public Member(String email, String password, String name) {
        this.email = email;
        this.password = password;
        this.name = name;
    }

}
