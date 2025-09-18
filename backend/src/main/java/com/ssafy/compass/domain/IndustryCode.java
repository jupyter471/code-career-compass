package com.ssafy.compass.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Getter;

@Entity
@Getter
public class IndustryCode {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private String name;

    private int code;
}
