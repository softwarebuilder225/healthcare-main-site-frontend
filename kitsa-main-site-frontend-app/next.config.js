const { withSentryConfig } = require("@sentry/nextjs");

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/webp", "image/avif"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      { protocol: "https", hostname: "**.cloudfront.net" },
      // Add other CDN domains if used:
      // { protocol: "https", hostname: "assets.example.com" },
    ],
  },
  trailingSlash: false,
  reactStrictMode: true,
  compress: true,
  // Keep rewrites
  async rewrites() {
    return [
      {
        source: "/ws/abp/:path*",
        destination: `${process.env.NEXT_PUBLIC_BACKEND_APB_API_URL}/:path*`,
      },
      {
        source: "/ws/website/:path*",
        destination: `${process.env.NEXT_PUBLIC_BACKEND_WEBSITE_API_URL}/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/_next/image/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/images/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  output: "standalone",
  webpack: (config) => {
    return config;
  },
};

module.exports = withSentryConfig(nextConfig, {
  org: "kitsa",
  project: "main-website-nextjs-frontend",
  silent: process.env.CI === "true",
  telemetry: false,
  dryRun: process.env.CI === "true",
  widenClientFileUpload: true,
  tunnelRoute: "/monitoring",
  disableLogger: true,
  automaticVercelMonitors: true,
});
