package com.ssafy;

import com.ssafy.read.XmlReader;
import com.ssafy.tag.TagSpark;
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
            //태크 실행
                XmlReader reader =ctx.getBean(XmlReader.class);
            TagSpark tagSpark =ctx.getBean(TagSpark.class);
            try {
                reader.tagRead();
                reader.postRead();
                tagSpark.tagDBSave();
                tagSpark.tagDateDBSave();
            } finally {
            }
        }
    }
}