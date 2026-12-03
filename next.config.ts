import type { NextConfig } from "next";

const config: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: { root: process.cwd() },
  outputFileTracingRoot: process.cwd(),
  outputFileTracingIncludes: { "/": ["./assets/print-room/shift-note.m4a"] },
  outputFileTracingExcludes: { "/*": ["./archives/**/*"] },
  experimental: {
    // Keep disk caching optional on ExFAT development volumes.
    turbopackFileSystemCacheForDev:
      process.env.TURBOPACK_FILESYSTEM_CACHE !== "false",
    turbopackFileSystemCacheForBuild:
      process.env.TURBOPACK_FILESYSTEM_CACHE !== "false",
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www\\.playchambana\\.com" }],
        destination: "https://playchambana.com/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default config;
