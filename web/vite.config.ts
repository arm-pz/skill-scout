import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In dev, /api goes to the Python server (python -m skill_scout.cli serve).
export default defineConfig({
  base: "./",
  plugins: [react()],
  // Fonts (latin only) are inlined so the built page needs no extra requests.
  build: { assetsInlineLimit: 120_000 },
  server: {
    port: 5173,
    proxy: { "/api": "http://127.0.0.1:8787" },
  },
});
