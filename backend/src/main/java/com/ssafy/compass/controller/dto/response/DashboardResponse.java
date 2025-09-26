package com.ssafy.compass.controller.dto.response;

import com.ssafy.compass.domain.Answer;
import com.ssafy.compass.domain.Post;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
public class DashboardResponse {
    private List<InterestTrend> interestTrends;
    private List<String> trace;
    private PopularPost popularPost;
    private PopularAnswer popularAnswer;

    public static class InterestTrend{
        private int year;
        private int rate;

        public InterestTrend() {};

        public InterestTrend(int year, int rate) {
            this.year = year;
            this.rate = rate;
        }

        public int getYear() {
            return year;
        }

        public int getRate() {
            return rate;
        }
    }

    @Getter
    @AllArgsConstructor
    public static class PopularPost {
        private long id;
        private LocalDateTime createdDate;
        private String title;
        private String body;
        private int score;

        public static PopularPost from(Post post) {
            return new PopularPost(
                    post.getId(),
                    post.getCreatedDate(),
                    post.getTitle(),
                    post.getBody(),
                    post.getScore()
            );
        }
    }

    @Getter
    @AllArgsConstructor
    public static class PopularAnswer {
        private long id;
        private LocalDateTime createdDate;
        private String body;
        private int score;

        public static PopularAnswer from(Answer answer) {
            if (answer == null) return null;

            return new PopularAnswer(
                    answer.getId(),
                    answer.getCreatedDate(),
                    answer.getBody(),
                    answer.getScore()
            );
        }
    }

    public static DashboardResponse of(
            List<InterestTrend> interestTrends,
            List<String> trace,
            Post post,
            Answer answer
    ) {
        DashboardResponse dto = new DashboardResponse();
        dto.interestTrends = interestTrends;
        dto.trace = trace;
        if (post != null) dto.popularPost = PopularPost.from(post);
        if (answer != null) dto.popularAnswer = PopularAnswer.from(answer);
        return dto;
    }
}
