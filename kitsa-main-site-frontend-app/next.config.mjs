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
        source: '/terms-and-conditions',
        destination: '/terms-and-conditions.html',
      },
      // Add similar entries for other pages
    ];
  },
};

export default nextConfig;
