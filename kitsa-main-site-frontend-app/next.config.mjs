/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true, // Disables server-side image optimization
  },
  trailingSlash: true,
};

export default nextConfig;
