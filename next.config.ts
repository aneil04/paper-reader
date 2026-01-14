import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
  // Turbopack configuration
  turbopack: {},
  // Externalize pdf-parse to avoid bundling issues
  serverExternalPackages: ["pdf-parse"],
};

export default nextConfig;
