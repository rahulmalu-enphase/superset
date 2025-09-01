import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // when frontend calls /api → it will be forwarded to backend
      "/api": {
        target: "https://superset-develop.solargraf.com/",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
