package com.ssafy.read;

import lombok.RequiredArgsConstructor;
import org.apache.spark.sql.Dataset;
import org.apache.spark.sql.Row;
import org.apache.spark.sql.SparkSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@RequiredArgsConstructor
@Component
public class XmlReader {

    protected final SparkSession spark;

    @Value("${spark.xml.path}")
    protected String xmlPath;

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
                    .load(xmlPath+"Posts_sample.xml");
            isPostProcess=true;
        }

        // 결과 확인 (상위 5개)
        postDf.show(5);
        // 스키마 출력
        postDf.printSchema();

        return postDf;
    }

}
