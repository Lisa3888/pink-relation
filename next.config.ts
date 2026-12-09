import type { NextConfig } from "next";

// Cache Components are disabled: nearly every page is personal and session-bound,
// so pages render per request (previous caching model).
const nextConfig: NextConfig = {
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
