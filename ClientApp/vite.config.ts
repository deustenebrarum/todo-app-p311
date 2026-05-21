import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/auth": "https://localhost:7000",
      "/todo": "https://localhost:7000",
      "/status": "https://localhost:7000",
      "/tag": "https://localhost:7000"
    }
  },
  build: {
    outDir: "../wwwroot",
    emptyOutDir: true
  }
});
