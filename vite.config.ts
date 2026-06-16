import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  root: ".",
  build: {
    outDir: "dist/client",
    emptyOutDir: true,
  },
  server: {
    port: parseInt(process.env.CLIENT_PORT || "5173", 10),
    proxy: {
      "/api": `http://localhost:${process.env.SERVER_PORT || "8080"}`,
    },
  },
});
