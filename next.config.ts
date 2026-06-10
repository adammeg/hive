import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/r/:slug/t/:token",
        destination: "/:slug/t/:token",
        permanent: true,
      },
      {
        source: "/api/r/:slug/:path*",
        destination: "/api/:slug/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
