module.exports = {
  output: "export",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // async rewrites() {
  //   return [
  //     // Rewrite everything else to use `pages/index`
  //     {
  //       source: '/:path*',
  //       destination: '/',
  //     },
  //   ];
  // },
};
