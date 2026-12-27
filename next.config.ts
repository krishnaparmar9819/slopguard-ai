import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["typescript"],
  // The IPC worker loads source and packages outside Next's module graph.
  outputFileTracingIncludes: {
    "/api/audit": [
      "./scripts/isolated-audit.mjs", "./lib/analysis/**/*.ts",
      "./lib/projectLimits.ts", "./lib/source-format.ts", "./lib/privacy.ts", "./lib/fixEvidence.ts",
      "./types/**/*.ts", "./tsconfig.json", "./package.json", "./package-lock.json",
      "./node_modules/tsx/**/*", "./node_modules/esbuild/**/*",
      "./node_modules/@esbuild/**/*", "./node_modules/typescript/**/*",
      "./node_modules/@babel/parser/**/*", "./node_modules/@babel/types/**/*",
      "./node_modules/@babel/helper-string-parser/**/*",
      "./node_modules/@babel/helper-validator-identifier/**/*",
      "./node_modules/acorn/**/*", "./node_modules/@lezer/**/*",
      "./node_modules/@types/node/**/*", "./node_modules/@types/react/**/*",
      "./node_modules/@types/react-dom/**/*", "./node_modules/csstype/**/*",
      "./node_modules/undici-types/**/*", "./node_modules/diff/**/*",
      "./node_modules/lucide-react/package.json", "./node_modules/lucide-react/dist/**/*.d.ts",
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
