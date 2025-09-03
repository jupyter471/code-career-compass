package com.ssafy.spark;

import org.apache.spark.sql.*;

public class SparkReader {

    public static void read(SparkSession spark) {
        // XML 파일 경로 (StackOverflow 예시 데이터)
        String path = "C:/Users/SSAFY/Desktop/stackoverflow_dataset/stackoverflow.com/Tags.xml";

        // spark-xml 패키지를 이용해서 XML 읽기
        Dataset<Row> df = spark.read()
                .format("xml")
                .option("rowTag", "row")   // XML에서 반복되는 row 태그 지정
                .load(path);

        // 결과 확인 (상위 5개)
        df.show(5);

        // 스키마 출력
        df.printSchema();

        Dataset<Row> tags = df.select(
                df.col("_Id").cast("long").alias("id"),
                df.col("_TagName").alias("name"),
                df.col("_Count").cast("long").alias("count")
        );

        // PostgreSQL 연결 정보
        String url = "jdbc:postgresql://localhost:5432/trend";
        String user = "postgres";   // 본인 계정
        String password = "1234"; // 본인 비밀번호

        // PostgreSQL에 쓰기
        tags.write()
                .format("jdbc")
                .option("url", url)
                .option("dbtable", "tag")   // public 스키마의 tag 테이블
                .option("user", user)
                .option("password", password)
                .option("driver", "org.postgresql.Driver")
                .mode(SaveMode.Append)      // Append = 데이터 추가
                .save();
    }

}
