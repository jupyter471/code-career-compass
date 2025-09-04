package com.ssafy.tag;

import com.ssafy.base.AbstractSparkIO;
import org.apache.spark.sql.Dataset;
import org.apache.spark.sql.Row;
import org.apache.spark.sql.SaveMode;
import org.apache.spark.sql.SparkSession;
import org.springframework.stereotype.Component;

@Component
public class TagSpark extends AbstractSparkIO {

    public TagSpark(SparkSession spark) {
        super(spark);
    }

    /*
        xml 정보 읽기
     */
    public void read() {
        // spark-xml 패키지를 이용해서 XML 읽기
        Dataset<Row> df = spark.read()
                .format("xml")
                .option("rowTag", "row")   // XML에서 반복되는 row 태그 지정
                .load(xmlPath);

        // 결과 확인 (상위 5개)
        df.show(5);
        // 스키마 출력
        df.printSchema();

        dbSave(df);
    }

    /*
        데이터베이스 SAVE
     */
    private void dbSave(Dataset<Row> df){
        // PostgreSQL에 쓰기
        Dataset<Row> tags = df.select(
                df.col("_Id").cast("long").alias("id"),
                df.col("_TagName").alias("name"),
                df.col("_Count").cast("long").alias("count")
        );

        tags.write()
                .format("jdbc")
                .option("url", dbUrl)
                .option("dbtable", "tag")   // public 스키마의 tag 테이블
                .option("user", dbUser)
                .option("password", dbPassword)
                .option("driver", "org.postgresql.Driver")
                .mode(SaveMode.Append)      // Append = 데이터 추가
                .save();
    }

}
