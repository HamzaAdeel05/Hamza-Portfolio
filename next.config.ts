import type { NextConfig } from "next";

/**
 * GitHub Pages serves plain files from a folder named after the repository.
 * Its workflow sets this to build the site that way; every other build is
 * unaffected. Cache Components do not support static exports yet.
 */
const pagesPath = process.env.PAGES_PATH;

const nextConfig: NextConfig = {
  cacheComponents: !pagesPath,
  partialPrefetching: !pagesPath,
  ...(pagesPath && {
    output: "export",
    basePath: pagesPath,
    trailingSlash: true,
    env: { NEXT_PUBLIC_BASE_PATH: pagesPath },
    images: { loader: "custom", loaderFile: "./src/lib/pagesImage.ts" },
  }),
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // Import shaders as plain strings, no loader required.
      "*.glsl": { type: "raw" },
    },
  },
};

export default nextConfig;
