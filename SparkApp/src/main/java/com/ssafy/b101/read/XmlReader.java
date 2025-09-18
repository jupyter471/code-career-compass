package com.ssafy.b101.read;

import org.apache.spark.sql.Dataset;
import org.apache.spark.sql.Row;
import org.apache.spark.sql.SparkSession;

public class XmlReader {
    SparkSession spark = SparkSession.builder()
            .appName("Spark XML Reader")
            .config("spark.driver.extraJavaOptions",
                    "--add-opens=java.base/java.io=ALL-UNNAMED --add-opens=java.base/sun.nio.cs=ALL-UNNAMED")
            .config("spark.executor.extraJavaOptions",
                    "--add-opens=java.base/java.io=ALL-UNNAMED --add-opens=java.base/sun.nio.cs=ALL-UNNAMED")
            .getOrCreate();

    protected String xmlPath="/data/";

    private boolean isTagProcess=false;
    private Dataset<Row> tagDf;
    private boolean isPostProcess=false;
    private Dataset<Row> postDf;

    /*
        tag xml 정보 읽기
     */
    public Dataset<Row> tagRead() {
        // spark-xml 패키지를 이용해서 XML 읽기
        if(!isTagProcess){
            tagDf = spark.read()
                    .format("xml")
                    .option("rowTag", "row")   // XML에서 반복되는 row 태그 지정
                    .option("charset","UTF-8")
                    .load(xmlPath+"Tags.xml");
            isTagProcess=true;
        }

        // 결과 확인 (상위 5개)
        tagDf.show(5);
        // 스키마 출력
        tagDf.printSchema();

        return tagDf;
    }

    /*
    tag xml 정보 읽기
    */
    public Dataset<Row> postRead() {
        // spark-xml 패키지를 이용해서 XML 읽기
        if(!isPostProcess){
            postDf = spark.read()
                    .format("xml")
                    .option("rowTag", "row")   // XML에서 반복되는 row 태그 지정
                    .option("charset","UTF-8")
                    .load(xmlPath+"Posts.xml");
            isPostProcess=true;
        }

        // 결과 확인 (상위 5개)
        postDf.show(5);
        // 스키마 출력
        postDf.printSchema();

        return postDf;
    }

}
