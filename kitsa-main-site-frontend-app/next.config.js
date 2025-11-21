const { withSentryConfig } = require("@sentry/nextjs");

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ["image/webp", "image/avif"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  trailingSlash: false,
  transpilePackages: ["@tiptap/pm"],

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
