import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  // Don't generate AGENTS.md (notes for AI coding tools) on every `next dev`.
  agentRules: false,
  images: {
    // Remote hosts allowed for next/image. Project screenshots live in /public,
    // and dev.to covers are loaded unoptimised, so only GitHub avatars are needed.
    // Add a host here if you point an image at another site.
    remotePatterns: [{ protocol: 'https', hostname: 'avatars.githubusercontent.com' }],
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
