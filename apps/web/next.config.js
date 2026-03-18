/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow Unsplash images in next/image
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  // Transpile the shared workspace package
  transpilePackages: ["@commerce/shared"],
};

module.exports = nextConfig;
