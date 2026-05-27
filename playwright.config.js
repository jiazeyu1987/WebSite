import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.js",
  timeout: 120000,
  use: {
    baseURL: "http://127.0.0.1:4174",
    headless: true
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1 --port 4174 --strictPort",
    env: {
      VITE_SHOWROOM_SITE_KEY: "yingtai-showroom",
      VITE_SHOWROOM_STAGE: "TEST"
    },
    url: "http://127.0.0.1:4174",
    reuseExistingServer: false,
    timeout: 120000
  }
})
