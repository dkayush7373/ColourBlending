import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// ASSUMPTION: Unpinned test tools must support Node 20 and Vitest 1.6's Vite 5 runtime.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    coverage: {
      provider: "v8",
      include: ["lib/**/*.ts"],
    },
  },
});
