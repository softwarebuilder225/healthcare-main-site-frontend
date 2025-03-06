/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true, // Disables server-side image optimization
  },
  trailingSlash: true,
  async rewrites() {
    return [
      {
        source: '/:path*',
        destination: '/:path*/index.html',
      },
      {
        source: '/:path*',
        destination: '/index.html',
      },
    ]
  },
};

export default nextConfig;
