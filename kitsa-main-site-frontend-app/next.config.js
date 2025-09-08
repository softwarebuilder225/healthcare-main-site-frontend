const { withSentryConfig } = require("@sentry/nextjs");

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  trailingSlash: false,
  transpilePackages: ["@tiptap/pm"],

  async rewrites() {
    return [
      // WebSocket path (FastAPI)
      {
        source: "/ws/abp/:path*",
        destination: `${process.env.NEXT_PUBLIC_BACKEND_APB_API_URL}/:path*`,
      },
    ];
  },
};

module.exports = withSentryConfig(nextConfig, {
  org: "kitsa",
  project: "main-website-nextjs-frontend",
  silent: !process.env.CI,
  widenClientFileUpload: true,
  tunnelRoute: "/monitoring",
  disableLogger: true,
  automaticVercelMonitors: true,
});
