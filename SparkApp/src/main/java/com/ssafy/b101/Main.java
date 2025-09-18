package com.ssafy.b101;

import com.ssafy.b101.read.XmlReader;
import com.ssafy.b101.tag.PostSpark;
import com.ssafy.b101.tag.TagSpark;

public class Main {
    public static XmlReader reader;
    public static TagSpark tagSpark;
    public static PostSpark postSpark;

    public static String dbUrl = "jdbc:postgresql://j13b101a.p.ssafy.io:5432/trend?charSet=UTF8";
    public static String dbUser = "admin";
    public static String dbPassword = "ssafyb101team989999000001";
    public static String dbDriver = "org.postgresql.Driver";


    public static void main(String[] args) {
        reader = new XmlReader();
        tagSpark = new TagSpark();
        postSpark = new PostSpark();

        reader.tagRead();
        reader.postRead();

        //Post
//        postSpark.postDBSave();
        //Answer
//        postSpark.answerDBSave();

        //Tag
//        tagSpark.tagDBSave();
        //TagDate
        tagSpark.tagDateDBSave();
        //TagAndPost
        tagSpark.tagAndPostDBSave();
    }
}