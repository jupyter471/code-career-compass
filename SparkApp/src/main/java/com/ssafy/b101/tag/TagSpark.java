package com.ssafy.b101.tag;

import com.ssafy.b101.Main;
import com.ssafy.b101.read.XmlReader;
import org.apache.spark.sql.*;

import static org.apache.spark.sql.functions.*;

public class TagSpark  {

    XmlReader xmlReader = Main.reader;

    /*
        tag 데이터베이스 SAVE
     */
    public void tagDBSave(){
        Dataset<Row> tagXml = xmlReader.tagRead();

        // PostgreSQL에 쓰기
        Dataset<Row> tags = tagXml.select(
                tagXml.col("_Id").cast("long").alias("id"),
                tagXml.col("_TagName").alias("name"),
                tagXml.col("_Count").cast("long").alias("total_post_count")
        );

        tags.write()
                .format("jdbc")
                .option("url", Main.dbUrl)
                .option("dbtable", "tag")   // public 스키마의 tag 테이블
                .option("user", Main.dbUser)
                .option("password", Main.dbPassword)
                .option("driver", Main.dbDriver)
                .mode(SaveMode.Overwrite)      // Append = 데이터 추가
                .save();
    }

    /*
        tag_date 데이터베이스 SAVE
     */
    public void tagDateDBSave(){

        // taq.xml 읽기
        Dataset<Row> tagXml = xmlReader.tagRead();

        //tagXml중 필요한 값 추출
        Dataset<Row> tagNameToId = tagXml.select(
                lower(col("_TagName")).alias("name"), // lower은 대문자를 소문자로 변환
                col("_Id").cast("long").alias("tag_id")
        );

        // Posts.xml 읽기
        Dataset<Row> posts = xmlReader.postRead();

        // NULL/이스케이프 처리 후 태그 배열 추출
        Column tagsSafe  = coalesce(col("_Tags"), lit(""));
        Column unescaped = regexp_replace(regexp_replace(tagsSafe, "&lt;", "<"), "&gt;", ">");
        Column trimmed   = regexp_replace(regexp_replace(unescaped, "^<", ""), ">$", "");

        Dataset<Row> postTagsExploded = posts
                .filter(col("_PostTypeId").cast("int").equalTo(1))                      // 질문만 사용
                .withColumn("year", year(to_timestamp(col("_CreationDate"))))            // 연도
                .withColumn("tag_name", explode(                                          // 태그 explode
                        when(length(trimmed).gt(lit(0)), split(trimmed, "><"))
                                .otherwise(array())
                ))
                .withColumn("tag_name", lower(col("tag_name")));

        //(tag_id, year)별 게시물 수 집계
        Dataset<Row> tagYearCnt = postTagsExploded
                // broadcast (조인 할 때 작은 데이터를 큰 분산 된 데이터에 전부 복사를 해서 join을 처리하는 방법 (네트워크 비용 감소 , 메모리 비용 증가))
                .join(broadcast(tagNameToId), col("tag_name").equalTo(tagNameToId.col("name")), "inner")
                .groupBy(col("tag_id"), col("year"))
                .agg(count(lit(1)).cast("int").alias("post_count"));

        //TagDate 테이블에 저장
//         TagDate 스키마: (id SERIAL, year INTEGER, tag_id LONG, cnt INTEGER)

//        tagYearCnt.select("year", "tag_id", "post_count")
//                .coalesce(1)
//                .write()
//                .format("jdbc")
//                .option("url", Main.dbUrl)
//                .option("dbtable", "tag_date")
//                .option("user", Main.dbUser)
//                .option("password", Main.dbPassword)
//                .option("driver", Main.dbDriver)
//                .mode(SaveMode.Append)
//                .save();

        tagYearCnt.select("year", "tag_id", "post_count")
                .coalesce(1)  // 하나의 파일로 모으고 싶으면 (선택)
                .write()
                .option("header", "true")
                .option("delimiter", ",")
                .mode(SaveMode.Append)
                .csv("/data/tag_date");

//        tagYearCnt.select("year", "tag_id", "post_count")
//                .foreachPartition(rows -> {
//                    Class.forName("org.postgresql.Driver");
//                    try (java.sql.Connection conn = java.sql.DriverManager.getConnection(Main.dbUrl, Main.dbUser, Main.dbPassword)) {
//                        conn.setAutoCommit(false);
//                        String sql = "INSERT INTO tag_date(year, tag_id, post_count) VALUES (?, ?, ?) " +
//                                "ON CONFLICT (year, tag_id) DO UPDATE " +
//                                "SET post_count = tag_date.post_count + EXCLUDED.post_count";
//                        try (java.sql.PreparedStatement ps = conn.prepareStatement(sql)) {
//                            int i = 0;
//                            while (rows.hasNext()) {
//                                org.apache.spark.sql.Row r = rows.next();
//                                ps.setInt(1, r.getInt(0));     // year
//                                ps.setLong(2, r.getLong(1));   // tag_id
//                                ps.setInt(3, r.getInt(2));     // post_count
//                                ps.addBatch();
//                                if (++i % 1000 == 0) ps.executeBatch();
//                            }
//                            ps.executeBatch();
//                        }
//                        conn.commit();
//                    }
//                });

    }

    /*
        질문/태그 데이터베이스 SAVE
    */
    public void tagAndPostDBSave(){
        // 1) tag.xml 읽기 → (name, tag_id) 준비 (소문자 통일)
        Dataset<Row> tagXml = xmlReader.tagRead();
        Dataset<Row> tagNameToId = tagXml.select(
                lower(col("_TagName")).alias("name"),
                col("_Id").cast("long").alias("tag_id")
        );

        // 2) posts.xml 읽기
        Dataset<Row> posts = xmlReader.postRead();

        // 3) Tags 문자열 안전 처리 & 파싱
        Column tagsSafe  = coalesce(col("_Tags"), lit(""));
        Column unescaped = regexp_replace(regexp_replace(tagsSafe, "&lt;", "<"), "&gt;", ">");
        Column trimmed   = regexp_replace(regexp_replace(unescaped, "^<", ""), ">$", "");

        // 4) 질문만(PostTypeId=1) 선택 → 태그 explode → 소문자 통일
        Dataset<Row> postTagsExploded = posts
                .filter(col("_PostTypeId").cast("int").equalTo(1))
                .withColumn("post_id", col("_Id").cast("long"))
                .withColumn(
                        "tag_name",
                        explode(
                                when(length(trimmed).gt(lit(0)), split(trimmed, "><"))
                                        .otherwise(array())
                        )
                )
                .withColumn("tag_name", lower(col("tag_name")))
                .select("post_id", "tag_name");

        // 5) tag 테이블과 조인해서 (tag_id, post_id) 얻기
        Dataset<Row> tagAndPost = postTagsExploded
                .join(broadcast(tagNameToId),
                        postTagsExploded.col("tag_name").equalTo(tagNameToId.col("name")),
                        "inner")
                .select(tagNameToId.col("tag_id"), postTagsExploded.col("post_id"))
                .distinct(); // 중복 제거


        // 6) JDBC로 저장
//        tagAndPost.write()
//                .format("jdbc")
//                .option("url", Main.dbUrl)
//                .option("dbtable", "tag_and_post")
//                .option("user", Main.dbUser)
//                .option("password", Main.dbPassword)
//                .option("driver", Main.dbDriver)
//                .mode(SaveMode.Append)
//                .save();

        tagAndPost.coalesce(1)  // 하나의 파일로 모으고 싶으면 (선택)
                .write()
                .option("header", "true")
                .option("delimiter", ",")
                .mode(SaveMode.Append)
                .csv("/data/tag_and_post");

//        tagAndPost.foreachPartition(rows -> {
//            Class.forName("org.postgresql.Driver");
//            try (java.sql.Connection conn = java.sql.DriverManager.getConnection(Main.dbUrl, Main.dbUser, Main.dbPassword)) {
//                conn.setAutoCommit(false);
//                String sql = "INSERT INTO tag_and_post(tag_id, post_id) VALUES (?, ?) " +
//                        "ON CONFLICT (tag_id, post_id) DO NOTHING";
//                try (java.sql.PreparedStatement ps = conn.prepareStatement(sql)) {
//                    int i = 0;
//                    while (rows.hasNext()) {
//                        org.apache.spark.sql.Row r = rows.next();
//                        ps.setLong(1, r.getLong(0)); // tag_id
//                        ps.setLong(2, r.getLong(1)); // post_id
//                        ps.addBatch();
//                        if (++i % 1000 == 0) ps.executeBatch(); // batchsize 튜닝
//                    }
//                    ps.executeBatch();
//                }
//                conn.commit();
//            }
//        });
    }
}
