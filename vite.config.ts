import path from "path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const BACKEND_TARGET = process.env.VITE_BACKEND_TARGET ?? "http://localhost:8080";
// Lets new endpoints use a local backend while other requests use the deployed API.
const GITHUB_BACKEND_TARGET =
  process.env.VITE_GITHUB_BACKEND_TARGET ?? BACKEND_TARGET;
const SPOTIFY_PLAYBACK_BACKEND_TARGET =
  process.env.VITE_SPOTIFY_PLAYBACK_BACKEND_TARGET ?? BACKEND_TARGET;

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    allowedHosts: true,
    proxy: {
      "/api/github": {
        target: GITHUB_BACKEND_TARGET,
        changeOrigin: true,
      },
      "/api/spotify/currently-playing": {
        target: SPOTIFY_PLAYBACK_BACKEND_TARGET,
        changeOrigin: true,
      },
      "/api": {
        target: BACKEND_TARGET,
        changeOrigin: true,
      },
    },
  },
  preview: {
    proxy: {
      "/api": {
        target: BACKEND_TARGET,
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
