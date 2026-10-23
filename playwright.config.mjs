import { defineConfig } from '@playwright/test';

// Windows uses the installed Edge engine; other systems use Playwright Chromium.
const channel = process.env.PLAYWRIGHT_CHANNEL || (process.platform === 'win32' ? 'msedge' : undefined);
export default defineConfig({
  testDir: './tests/browser', workers: 1, fullyParallel: false, retries: 0,
  forbidOnly: true, timeout: 30000, reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4174', channel, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }
  ]
});
