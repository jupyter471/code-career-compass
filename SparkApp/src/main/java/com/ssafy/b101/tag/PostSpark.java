package com.ssafy.b101.tag;

import com.ssafy.b101.Main;
import com.ssafy.b101.read.XmlReader;
import org.apache.spark.sql.Dataset;
import org.apache.spark.sql.Row;
import org.apache.spark.sql.SaveMode;

import static org.apache.spark.sql.functions.col;
import static org.apache.spark.sql.functions.to_timestamp;

public class PostSpark {
    XmlReader xmlReader = Main.reader;

    /*
        post 데이터베이스 SAVE
     */
    public void postDBSave() {
        // Posts.xml 읽기
        Dataset<Row> postXml = xmlReader.postRead();

        // 스키마에 맞게 컬럼 매핑
        Dataset<Row> posts = postXml
                .filter(col("_PostTypeId").cast("int").equalTo(1)) // 질문글만
                .select(
                    postXml.col("_Id").cast("long").alias("id"),
                    postXml.col("_AcceptedAnswerId").cast("long").alias("accepted_answer_id"),
                    to_timestamp(postXml.col("_CreationDate")).alias("created_date"),
                    postXml.col("_Score").cast("int").alias("score"),
                    postXml.col("_ViewCount").cast("int").alias("view_count"),
                    postXml.col("_Body").alias("body"),
                    postXml.col("_Title").alias("title")
                );

        // PostgreSQL 저장
        posts.write()
                .format("jdbc")
                .option("url", Main.dbUrl)
                .option("dbtable", "post")   // public 스키마의 post 테이블
                .option("user", Main.dbUser)
                .option("password", Main.dbPassword)
                .option("driver", Main.dbDriver)
                .mode(SaveMode.Append)       // Append = 데이터 추가
                .save();
    }

    public void answerDBSave() {
        // Posts.xml 읽기
        Dataset<Row> postXml = xmlReader.postRead();

        // 스키마에 맞게 컬럼 매핑
        Dataset<Row> answers = postXml
                .filter(col("_PostTypeId").cast("int").equalTo(2))
                .select(
                        postXml.col("_Id").cast("long").alias("id"),
                        to_timestamp(postXml.col("_CreationDate")).alias("created_date"),
                        postXml.col("_Score").cast("int").alias("score"),
                        postXml.col("_Body").alias("body"),
                        postXml.col("_ParentId").cast("long").alias("post_id") // 연결될 질문글 ID
                );

        // PostgreSQL 저장
        answers.write()
                .format("jdbc")
                .option("url", Main.dbUrl)
                .option("dbtable", "answer")   // public 스키마의 post 테이블
                .option("user", Main.dbUser)
                .option("password", Main.dbPassword)
                .option("driver", Main.dbDriver)
                .mode(SaveMode.Append)       // Append = 데이터 추가
                .save();
    }

}
