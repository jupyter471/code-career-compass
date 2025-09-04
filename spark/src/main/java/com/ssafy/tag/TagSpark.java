package com.ssafy.tag;

import com.ssafy.base.AbstractDBConfig;
import org.apache.spark.sql.Dataset;
import org.apache.spark.sql.Row;
import org.apache.spark.sql.SaveMode;
import org.apache.spark.sql.SparkSession;
import org.springframework.stereotype.Component;

@Component
public class TagSpark extends AbstractDBConfig {

    /*
        데이터베이스 SAVE
     */
    private void tagDBSave(Dataset<Row> df){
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
