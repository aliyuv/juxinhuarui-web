import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // 新中式川味美学色彩系统（提取自聚鑫华睿祥云印章与俏八妹品牌色）
      colors: {
        brand: {
          red: '#B8120A',       // 祥云川红（主色）
          redDark: '#8E0D07',   // 深红（悬停/强调）
          ink: '#161311',       // 焦炭墨黑（深色背景/主文字）
          charcoal: '#241F1C',  // 炭灰（次级深色卡片）
          paper: '#FAF6F0',     // 温润宣纸米白（浅色主背景）
          cream: '#F2EAE0',     // 浅暖米（辅助区块背景）
          gold: '#C89B54',      // 暖铜金（工艺线条/勋章）
          yellow: '#F5C518',    // 俏八妹烟火黄（子品牌点缀）
          muted: '#6B625B',     // 辅助文字灰
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Source Han Serif SC"', '"Songti SC"', 'SimSun', 'serif'],
        sans: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -10px rgba(22, 19, 17, 0.08)',
        elevated: '0 20px 50px -15px rgba(22, 19, 17, 0.16)',
      },
    },
  },
  plugins: [],
};

export default config;
