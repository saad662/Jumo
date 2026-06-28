import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",

  images: {
    unoptimized: true,
  },

  basePath: "/Laser-Trim-App",
  assetPrefix: "/Laser-Trim-App/",

  // Allow access from your local network during development
  allowedDevOrigins: ["192.168.2.206"],
};

export default nextConfig;