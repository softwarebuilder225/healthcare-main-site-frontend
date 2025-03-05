/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true, // Disables server-side image optimization
  },
  trailingSlash: false,
};

export default nextConfig;
