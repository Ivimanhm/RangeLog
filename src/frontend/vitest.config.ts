import { defineConfig, mergeConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
import viteConfig from "./vite.config";
export default mergeConfig(
  viteConfig,
  defineConfig({
    resolve: {
      alias: {
        vitest: fileURLToPath(
          new URL("./node_modules/vitest/dist/index.js", import.meta.url),
        ),
        "@tauri-apps/api": fileURLToPath(
          new URL("./node_modules/@tauri-apps/api", import.meta.url),
        ),
      },
    },
    test: {
      include: ["../../tests/frontend/**/*.test.ts"],
      environment: "node",
    },
  }),
);
