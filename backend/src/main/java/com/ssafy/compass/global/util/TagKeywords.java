package com.ssafy.compass.global.util;

import java.util.*;

public final class TagKeywords {
    private TagKeywords(){}

    public static final Map<String, List<Long>> KEYWORD_MAP = init();

    private static Map<String, List<Long>> init() {
        Map<String, List<Long>> map = new LinkedHashMap<>();
        map.put("웹개발", List.of(2L, 4L, 3L, 5L, 21L));
        map.put("웹마스터", List.of(2L, 4L, 3L, 820L, 382L));
        map.put("유지보수", Arrays.asList(17L, 1211L, 21L, 1603L, 119L));
        map.put("앱개발", Arrays.asList(1386L, 75599L, 17L, 104797L, 115695L));
        map.put("백엔드/서버개발", Arrays.asList(17L, 1211L, 21L, 46426L, 43464L));
        map.put("프론트엔드", Arrays.asList(3L, 92497L, 104257L, 84518L, 6367L));
        map.put("풀스택", Arrays.asList(3L, 17L, 1211L, 92497L, 21L));
        map.put("게임개발", Arrays.asList(10L, 9L, 102357L, 267L, 308L));
        map.put("GM(게임운영)", Arrays.asList(22L, 1299L, 6004L, 12329L, 3421L));

        map.put("데이터분석가", Arrays.asList(16L, 4452L, 22L, 107716L, 67719L));
        map.put("데이터엔지니어", Arrays.asList(16L, 1995L, 115270L, 2278L, 1554L));
        map.put("데이터 사이언티스트", Arrays.asList(16L, 67719L, 81490L, 115813L, 124253L));
        map.put("BI 엔지니어", Arrays.asList(22L, 107716L, 120914L, 522L, 8504L));

        map.put("보안관제", Arrays.asList(19823L, 2045L, 641L, 219L, 136L));
        map.put("보안컨설팅", Arrays.asList(136L, 183L, 5769L, 641L, 219L));
        map.put("정보보안", Arrays.asList(136L, 219L, 183L, 641L, 119L));

        map.put("SQA", Arrays.asList(1104L, 186L, 1000L, 1001L, 90230L));
        map.put("QA/테스터", Arrays.asList(186L, 2200L, 6004L, 90230L, 1000L));

        map.put("기술지원", Arrays.asList(58L, 64L, 390L, 90304L, 387L));
        map.put("SE(시스템엔지니어)", Arrays.asList(58L, 90304L, 106338L, 6605L, 86394L));
        map.put("DBA", Arrays.asList(21L, 256L, 30L, 22L, 150864L));

        map.put("개발PM", Arrays.asList(1363L, 6004L, 12329L, 508L, 1504L));
        map.put("IT컨설팅", Arrays.asList(1349L, 655L, 2804L, 58L, 119L));
        map.put("ICT컨설팅", Arrays.asList(116L, 136L, 48L, 657L, 119L));

        return Collections.unmodifiableMap(map);
    }

    public static List<Long> find(String raw) {
        String key = normalize(raw);
        return KEYWORD_MAP.getOrDefault(key, List.of());
    }

    private static String normalize(String s) {
        if (s == null) return null;
        return s.trim().replaceAll("\\s+", "");
    }
}
