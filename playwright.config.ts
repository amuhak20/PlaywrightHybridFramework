import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'list' : 'html',
  projects: [
    {
      name: 'api',
      testMatch: 'api/**/*.spec.ts',
      use: {
        baseURL: 'https://dummyjson.com',
        extraHTTPHeaders: {
          Accept: 'application/json',
        },
      },
    },
    {
      name: 'ui',
      testMatch: 'ui/**/*.spec.ts',
      use: {
        baseURL: 'https://openweathermap.org',
        viewport: { width: 1280, height: 720 },
      },
    },
  ],
});
