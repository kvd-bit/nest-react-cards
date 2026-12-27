import type { ThemeConfig } from 'antd';

export const theme: ThemeConfig = {
  token: {
    colorPrimary: '#1d4ed8',
    colorLink: '#1d4ed8',
    colorError: '#c62a2f',
    colorText: '#17232e',
    colorTextDescription: '#4d5c69',
    borderRadius: 4,
    controlHeight: 36,
    fontFamily: 'var(--font)',
  },
  components: {
    // Safari on iPhone zooms the page in when the font of a field is smaller
    Input: { inputFontSize: 16 },
  },
};
