package com.ssafy.compass.controller.dto.response;

import com.ssafy.compass.domain.Tag;
import lombok.Getter;

import java.util.List;

@Getter
public class TagResponse {
    private List<TagInfo> tags;

    public TagResponse() {}
    public TagResponse(List<TagInfo> tags) {
        this.tags = tags;
    }

    @Getter
    public static class TagInfo {
        long tagId;
        String tagName;

        public TagInfo(long tagId, String tagName) {
            this.tagId = tagId;
            this.tagName = tagName;
        }
    }

    public static TagResponse of(List<Tag> tags) {
        TagResponse dto = new TagResponse();
        List<TagInfo> infos = tags.stream()
                .map(i -> new TagInfo(i.getId(), i.getName()))
                .toList();

        dto.tags = infos;
        return dto;
    }
}
