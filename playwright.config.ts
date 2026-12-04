import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright 现代化端到端（E2E）测试配置
 * 结合语义化无障碍定位器（Role/Label/Placeholder），天然兼容 Playwright AI Test Agents。
 * 运行前会自动启动本地 Next.js 服务并在测试完成后自动关闭。
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45_000,
  fullyParallel: false,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop-chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
  ],
  webServer: {
    command: 'npm run start -- -p 3000',
    url: 'http://127.0.0.1:3000/api/health',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
