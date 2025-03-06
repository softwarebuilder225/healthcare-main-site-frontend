/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true, // Disables server-side image optimization
  },
  exportPathMap: async function () {
    return {
      '/': { page: '/' },
      '/about-us': { page: '/about-us' },
      '/terms-and-conditions': { page: '/terms-and-conditions' },
      '/privacy-policy': { page: '/privacy-policy' },
    };
  }
};

export default nextConfig;
