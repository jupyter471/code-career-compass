package com.ssafy;

import com.ssafy.read.XmlReader;
import com.ssafy.tag.PostSpark;
import com.ssafy.tag.TagSpark;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.PropertySource;

@Configuration
@ComponentScan(basePackages = "com.ssafy")
@PropertySource("classpath:application.properties")
@Slf4j
public class Main {

    public static void main(String[] args) {
        try (AnnotationConfigApplicationContext ctx =
                     new AnnotationConfigApplicationContext(Main.class)) {
            //태크 실행
            XmlReader reader =ctx.getBean(XmlReader.class);
            TagSpark tagSpark =ctx.getBean(TagSpark.class);
            PostSpark postSpark =ctx.getBean(PostSpark.class);
            try {
                reader.tagRead();
                reader.postRead();

                //Tag
                tagSpark.tagDBSave();
                //TagDate
                tagSpark.tagDateDBSave();
                //TagAndPost
                tagSpark.tagAndPostDBSave();

                //Post
                //postSpark.postDBSave();
                //Answer
                //postSpark.answerDBSave();


            } catch (Exception e){
                log.error("error : "+e);
            }
        }
    }
}