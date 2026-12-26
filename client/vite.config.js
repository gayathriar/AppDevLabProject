import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Requests to /api and /uploads are forwarded to the Express server.
const API_SERVER = "http://localhost:8080";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { "/api": API_SERVER, "/uploads": API_SERVER },
  },
});
