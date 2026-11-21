import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: "/",
  optimizeDeps: {
    include: [
      "@emotion/react",
      "@emotion/styled",
      "@mui/material",
      "@mui/material/styles",
      "@mui/material/Popper",
      "@mui/material/Tooltip",
      "@mui/icons-material",
      "@mui/x-charts",
      "@mui/x-data-grid",
    ],
  },
  resolve: {
      dedupe: ["react", "react-dom", "@mui/material", "@emotion/react", "@emotion/styled", "@mui/x-data-grid"],
    alias: {
      "@simplishelf/opscards/style.css": fileURLToPath(new URL("../dist/style.css", import.meta.url)),
      "@simplishelf/opscards": fileURLToPath(new URL("../src/index.ts", import.meta.url)),
      "react-native": fileURLToPath(new URL("./src/utils/reactNativeShim.tsx", import.meta.url)),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
});
