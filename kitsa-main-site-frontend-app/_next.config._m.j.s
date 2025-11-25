/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Enable image optimization for better Core Web Vitals
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Add aggressive caching for images
    minimumCacheTTL: 31536000, // 1 year
    // Add domains if using external images
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.cloudfront.net',
      },
    ],
  },
  trailingSlash: false,
  async redirects() {
    return [
      // Redirect trailing slash URLs to non-trailing slash
      {
        source: "/:path*/",
        destination: "/:path*",
        permanent: true,
      },
      // Redirect language-specific routes to main site (EN is default)
      {
        source: "/en",
        destination: "/",
        permanent: true,
      },
      {
        source: "/en/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/es",
        destination: "/",
        permanent: true,
      },
      {
        source: "/es/:path*",
        destination: "/:path*",
        permanent: true,
      },
    ];
  },
  // Use serverless build output format
  output: 'standalone',
  // Enable static optimization where possible
  reactStrictMode: true,
  // Add compression for large JSON files
  compress: true,
  // Configure webpack for GeoJSON optimization
  webpack: (config, { isServer }) => {
    // Add specific rules for processing GeoJSON files
    config.module.rules.push({
      test: /\.geojson$|\.json$/,
      type: "javascript/auto",
      use: [
        {
          loader: "json-loader",
        },
      ],
    });

    return config;
  },
  // Add custom headers for caching large static assets
  async headers() {
    return [
      {
        source: "/data/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      // Add aggressive caching for static images
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      // Cache Next.js optimized images
      {
        source: "/_next/image/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/api/auth/(.*)",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Access-Control-Allow-Methods", value: "GET,OPTIONS,PATCH,DELETE,POST,PUT" },
          { key: "Access-Control-Allow-Headers", value: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version" },
        ]
      }
    ];
  },
};

export default nextConfig;
