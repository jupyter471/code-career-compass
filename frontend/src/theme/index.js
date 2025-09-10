import { createSystem, defaultConfig } from "@chakra-ui/react";

const system = createSystem(defaultConfig, {
  theme: {
    tokens: {
      colors: {
        primary: {
          500: { value: "#6139B8" }, // 메인 퍼플
          600: { value: "#4f2f95" }, // hover 등에 쓸 한 단계 진한 색
        },
        accent: {
          500: { value: "#3C3B66" },
          600: { value: "#323257" },
        },
        neutral: {
          darkGray: { value: "#32363D" },
          blueGray: { value: "#36414E" },
        },
        font: {
          darkNavy:   { value: "#36384C" },
          offWhite:   { value: "#F4F7FB" },
          purpleGray: { value: "#A3A5C1" },
        },
      },
    },

    semanticTokens: {
      colors: {
        "colorPalette.primary.500": { value: "{colors.primary.500}" },
        "colorPalette.primary.600": { value: "{colors.primary.600}" },

        "colorPalette.accent.500":  { value: "{colors.accent.500}" },
        "colorPalette.accent.600":  { value: "{colors.accent.600}" },
      },
    },

    // 3) 전역 스타일
    globalCss: {
      "html, body, #root": { height: "100%" },
      body: {
        backgroundColor: "{colors.font.offWhite}",
        color: "{colors.font.darkNavy}",
      },
    },
  },
});

export default system;
