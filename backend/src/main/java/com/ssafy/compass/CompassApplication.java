package com.ssafy.compass;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class CompassApplication {
	public static void main(String[] args) {
		SpringApplication.run(CompassApplication.class, args);
	}
}
