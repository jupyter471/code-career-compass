package com.ssafy;

import com.ssafy.spark.SparkReader;
import org.apache.spark.sql.SparkSession;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.PropertySource;

@Configuration
@ComponentScan(basePackages = "com.ssafy")
@PropertySource("classpath:application.properties")
public class Main {

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx =
                     new AnnotationConfigApplicationContext(Main.class)) {

            SparkReader sparkReader = ctx.getBean(SparkReader.class);

            SparkSession spark = SparkSession.builder()
                    .appName("Spark XML Reader")
                    .master("local[*]")
                    .config("spark.driver.extraJavaOptions",
                            "--add-opens=java.base/java.io=ALL-UNNAMED --add-opens=java.base/sun.nio.cs=ALL-UNNAMED")
                    .config("spark.executor.extraJavaOptions",
                            "--add-opens=java.base/java.io=ALL-UNNAMED --add-opens=java.base/sun.nio.cs=ALL-UNNAMED")
                    .getOrCreate();

            try {
                sparkReader.read(spark);
            } finally {
                spark.stop();
            }
        }
    }
}