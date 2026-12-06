import { defineConfig, type UserConfig } from "vite";
import type { InlineConfig } from "vitest";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import tailwindcss from "@tailwindcss/vite";

const config = {
  plugins: [react(), tailwindcss(), tsconfigPaths()],
  server: {
    port: 8080,
  },
  test: {
    environment: "jsdom",
  },
} satisfies UserConfig & { test: InlineConfig };

export default defineConfig(config);
