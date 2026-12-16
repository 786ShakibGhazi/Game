import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/Game/",
  test: {
    include: ["src/**/*.test.{js,jsx,ts,tsx}"],
  },
  publicDir: "static",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      "/api": "http://127.0.0.1:8000",
      "/static": "http://127.0.0.1:8000",
      "/openapi.json": "http://127.0.0.1:8000",
      "/sw.js": "http://127.0.0.1:8000",
    },
  },
});
