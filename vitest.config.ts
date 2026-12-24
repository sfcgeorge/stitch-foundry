import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@stitch-foundry/stitch-format": fileURLToPath(
        new URL("./packages/stitch-format/src/index.ts", import.meta.url),
      ),
    },
  },
  test: {
    environment: "node",
    include: ["packages/*/test/**/*.test.ts", "apps/*/src/core/**/*.test.ts"],
  },
});
