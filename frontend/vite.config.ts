import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const BACKEND = "http://backend:8000";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    testTimeout: 15000,
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: ["node_modules/", "src/test/"],
    },
  },
  server: {
    host: "0.0.0.0",
    watch: {
      usePolling: true,
    },
    proxy: {
      "/auth":    { target: BACKEND, changeOrigin: true },
      "/members": { target: BACKEND, changeOrigin: true },
      "/users":   { target: BACKEND, changeOrigin: true },
      "/roles":   { target: BACKEND, changeOrigin: true },
      "/audit":    { target: BACKEND, changeOrigin: true },
      "/settings": { target: BACKEND, changeOrigin: true },
      "/groups":      { target: BACKEND, changeOrigin: true },
      "/backups":     { target: BACKEND, changeOrigin: true },
      "/attachments": { target: BACKEND, changeOrigin: true },
    },
  },
});
