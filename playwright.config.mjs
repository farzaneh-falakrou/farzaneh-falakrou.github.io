import { theme } from './src/styles/theme.mjs';
import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:43871';
export default defineConfig({
  testDir: 'tests/visual',
  snapshotPathTemplate: '{testDir}/baseline/' + (theme === 'default' ? '' : theme + '/') + '{platform}/{projectName}/{arg}{ext}',
  updateSnapshots: 'none',
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --port 43871 --ignore-lock', url: baseURL },
  use: { baseURL, channel: 'chrome', reducedMotion: 'reduce' },
  projects: [1440, 390].map(width => ({
    name: String(width), use: { viewport: { width, height: 900 } },
  })),
  workers: 2,
});
