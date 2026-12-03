// @ts-check
/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  images: {
    // Hosts allowed for next/image. Add a host here if you use remote images from it.
    domains: [
      'res.cloudinary.com',
      'avatars.githubusercontent.com',
      'mrkaushal.com',
      'i.ibb.co',
    ],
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
