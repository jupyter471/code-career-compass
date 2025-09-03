package com.ssafy;

import com.ssafy.spark.SparkReader;
import org.apache.spark.sql.SparkSession;

//TIP To <b>Run</b> code, press <shortcut actionId="Run"/> or
// click the <icon src="AllIcons.Actions.Execute"/> icon in the gutter.
public class Main {
    public static void main(String[] args) {
        SparkSession spark = SparkSession.builder()
                .appName("Spark XML Reader")
                .master("local[*]")
                // Spark 드라이버/실행기 JVM에도 동일한 오픈 옵션을 전달 (--add option)
                .config("spark.driver.extraJavaOptions",
                        "--add-opens=java.base/java.io=ALL-UNNAMED " +
                                "--add-opens=java.base/sun.nio.cs=ALL-UNNAMED")
                .config("spark.executor.extraJavaOptions",
                        "--add-opens=java.base/java.io=ALL-UNNAMED " +
                                "--add-opens=java.base/sun.nio.cs=ALL-UNNAMED")
                .getOrCreate();

        SparkReader.read(spark);

        spark.stop();

    }
}