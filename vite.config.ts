import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
const rootDir = decodeURIComponent(new URL(".", import.meta.url).pathname);

export default defineConfig({
  root: rootDir,
  plugins: [react(), tailwindcss()],
  build: {
    lib: {
      entry: {
        index: "src/index.ts",
        content: "src/content.ts",
        storefront: "src/components/Content/storefrontTypes.ts",
        "polyform-ui": "src/polyform-ui.ts",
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
          "@mui/x-data-grid",
          "@simplishelf/polyform",
          "react-big-calendar",
          "date-fns",
        ].some((name) => id === name || id.startsWith(`${name}/`)),
    },
    cssCodeSplit: false,
  },
});
