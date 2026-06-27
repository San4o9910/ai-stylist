import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Supabase Storage public/signed image URLs
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  experimental: {
    serverActions: {
      // Selfies / wardrobe photos can be a few MB
      bodySizeLimit: "8mb",
    },
  },
};

export default nextConfig;
