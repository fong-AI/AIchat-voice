import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "client",
  plugins: [react()],
  server: {
    port: 3001,
    host: true,
    open: true,
  },
  build: {
    outDir: "../dist",
    sourcemap: true,
  },
  define: {
    global: "globalThis",
  },
});
