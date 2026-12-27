import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
  test: {
    environment: "happy-dom",
    env: {
      VITE_DEFAULT_ADMIN_LANGUAGE: "en",
      VITE_CONTENT_LANGUAGES: "hy,en,ru",
      VITE_DEFAULT_CONTENT_LANGUAGE: "en",
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        loadPaths: ["node_modules"],
      },
    },
  },
});
