import { defineConfig } from "vite"

export default defineConfig({
  build: {
    target: "chrome108",
    outDir: "output/android-web",
    emptyOutDir: true,
    rollupOptions: { input: "android.html" }
  }
})
