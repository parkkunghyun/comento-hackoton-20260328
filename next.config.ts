import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  async redirects() {
    return [
      { source: "/selectrole", destination: "/select-role", permanent: false },
      { source: "/select_role", destination: "/select-role", permanent: false },
    ];
  },
};

export default nextConfig;
