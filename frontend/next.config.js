/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "standalone",
  images: {
    unoptimized: true,
    domains: [
      "images.unsplash.com",
      "upload.wikimedia.org",
      "media.formula1.com",
      "assets.formula1.com",
      "img.redbullcontentpool.com",
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
      },
      {
        protocol: "https",
        hostname: "media.formula1.com",
      },
      {
        protocol: "https",
        hostname: "assets.formula1.com",
      },
      {
        protocol: "https",
        hostname: "img.redbullcontentpool.com",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: process.env.BACKEND_INTERNAL_URL 
          ? `${process.env.BACKEND_INTERNAL_URL}/api/:path*` 
          : "http://127.0.0.1:8000/api/:path*",
      },
    ];
  },
};

module.exports = nextConfig;

