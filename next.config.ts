import type { NextConfig } from 'next';
import { OPTIMIZED_IMAGE_HOSTS } from './lib/images';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Don't generate AGENTS.md (notes for AI coding tools) on every `next dev`.
  agentRules: false,
  images: {
    // Serve modern formats: AVIF where supported, then WebP.
    formats: ['image/avif', 'image/webp'],
    // Remote hosts next/image may optimise (GitHub avatars, blog covers) — edit the list in lib/images.ts.
    remotePatterns: OPTIMIZED_IMAGE_HOSTS.map((hostname) => ({ protocol: 'https' as const, hostname })),
    // Optimised images are cached for a month.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
    ];
  },
};

export default nextConfig;
