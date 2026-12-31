import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

process.env.TZ = "America/Sao_Paulo"

const alias = { "@": fileURLToPath(new URL(".", import.meta.url)) }

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: "unit",
          include: ["app/**/*.test.ts"],
          environment: "node",
        },
      },
      {
        resolve: { alias },
        test: {
          name: "integration",
          include: ["tests/integration/**/*.test.ts"],
          environment: "node",
          setupFiles: "tests/support/integration-env.ts",
          globalSetup: "tests/support/integration-setup.ts",
          fileParallelism: false,
        },
      },
    ],
  },
})
