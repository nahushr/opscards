import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react()],
  base: "/",
  resolve: {
    dedupe: ["react", "react-dom", "@mui/material", "@emotion/react", "@emotion/styled"],
    alias: {
      "@simplishelf/opscards": fileURLToPath(new URL("../src/index.ts", import.meta.url)),
      "@polyform": fileURLToPath(new URL("../../polyform/src", import.meta.url)),
      "@": fileURLToPath(new URL("../../polyform/src", import.meta.url)),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
