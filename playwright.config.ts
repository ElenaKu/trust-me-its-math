import { defineConfig } from '@playwright/test';
export default defineConfig({ testDir: 'tests', testMatch: '*.e2e.ts', workers: 2, use: { baseURL: 'http://localhost:4173', launchOptions: { executablePath: process.env.CHROME_PATH } }, webServer: { command: 'npx vite preview --port 4173', port: 4173, reuseExistingServer: true } });
