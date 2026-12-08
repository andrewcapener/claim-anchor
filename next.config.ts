import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // Standalone mass tort landers live as static HTML in /public.
    return [{ source: '/social-media', destination: '/social-media/index.html' }]
  },
  experimental: {
    optimizePackageImports: ['framer-motion'],
  },
};

export default nextConfig;
