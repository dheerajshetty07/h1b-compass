import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output for easier deployment on Netlify/Docker
  // Vercel auto-detects Next.js so this is optional there
  output: 'standalone',
};

export default nextConfig;
