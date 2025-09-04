package com.ssafy.base;

import lombok.RequiredArgsConstructor;
import org.apache.spark.sql.SparkSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AbstractSparkIO {

    @Value("${spark.xml.path}")
    protected String xmlPath;

    @Value("${spring.datasource.url}")
    protected String dbUrl;

    @Value("${spring.datasource.username}")
    protected String dbUser;

    @Value("${spring.datasource.password}")
    protected String dbPassword;

    protected final SparkSession spark;

}
