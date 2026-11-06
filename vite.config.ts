import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const polyformSource = fileURLToPath(new URL("../polyform/src", import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@polyform": polyformSource,
    },
  },
  build: {
    lib: {
      entry: {
        index: "src/index.ts",
        content: "src/content.ts",
        storefront: "src/storefront/index.ts",
      },
      name: "OpsCards",
      formats: ["es", "cjs"],
      fileName: (format, entryName) =>
        format === "es" ? `${entryName}.js` : `${entryName}.cjs`,
      cssFileName: "style",
    },
    rollupOptions: {
      external: (id) =>
        [
          "react",
          "react-dom",
          "react/jsx-runtime",
          "react-native",
          "libphonenumber-js",
          "@emotion/react",
          "@emotion/styled",
          "@mui/material",
          "@mui/icons-material",
          "@mui/x-charts",
          "@simplishelf/polyform",
          "@simplishelf/super-data-grid",
          "@simplishelf/threadcraft",
        ].some((name) => id === name || id.startsWith(`${name}/`)),
    },
    cssCodeSplit: false,
  },
});
