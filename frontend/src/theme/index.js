import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  colors: {
    primary: {
      500: '#6139B8', // 메인 퍼플
    },
    neutral: {
      darkGray: '#32363D',
      blueGray: '#36414E',
    },
    accent: {
      navyBlue: '#3C3B66',
    },
    font: {
      darkNavy: '#36384C',
      offWhite: '#F4F7FB',
      purpleGray: '#A3A5C1',
    },
  },
  styles: {
    global: {
      body: {
        bg: 'font.offWhite',
        color: 'font.darkNavy',
      },
    },
  },
});

export default theme;
