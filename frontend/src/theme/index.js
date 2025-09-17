import { createSystem, defaultConfig } from '@chakra-ui/react';

const system = createSystem(
  {
    ...defaultConfig,
    theme: {
      ...defaultConfig.theme,
      tokens: {
        ...defaultConfig.theme.tokens,
        fonts: {
          body: 'Pretendard, system-ui, sans-serif',
          heading: 'Pretendard, system-ui, sans-serif',
          mono: 'Pretendard, system-ui, sans-serif',
        },
      },
    },
  },
  {
    theme: {
      tokens: {
        colors: {
          primary: {
            9: { value: '#6139B8' }, // 메인 퍼플 (기본)
            10: { value: '#4f2f95' }, // hover 등에 쓸 진한 색
            11: { value: '#3f2575' },
          },
          accent: {
            9: { value: '#3C3B66' },
            10: { value: '#323257' },
            11: { value: '#2a2a49' },
          },
          neutral: {
            darkGray: { value: '#32363D' },
            blueGray: { value: '#36414E' },
          },
          font: {
            darkNavy: { value: '#36384C' },
            offWhite: { value: '#F4F7FB' },
            purpleGray: { value: '#A3A5C1' },
          },
        },
      },

      semanticTokens: {
        colors: {
          'colorPalette.primary.9': { value: '{colors.primary.9}' },
          'colorPalette.primary.10': { value: '{colors.primary.10}' },
          'colorPalette.primary.11': { value: '{colors.primary.11}' },

          'colorPalette.accent.9': { value: '{colors.accent.9}' },
          'colorPalette.accent.10': { value: '{colors.accent.10}' },
          'colorPalette.accent.11': { value: '{colors.accent.11}' },
        },
      },

      // 3) 전역 스타일
      globalCss: {
        'html, body, #root': {
          height: '100%',
          fontFamily: 'Pretendard, system-ui, sans-serif !important',
        },
        body: {
          backgroundColor: '{colors.font.offWhite}',
          color: '{colors.font.darkNavy}',
          fontFamily: 'Pretendard, system-ui, sans-serif !important',
        },
        '*': {
          fontFamily: 'Pretendard, system-ui, sans-serif !important',
        },
        '[class*="chakra-"]': {
          fontFamily: 'Pretendard, system-ui, sans-serif !important',
        },
      },
    },
  },
);

export default system;
