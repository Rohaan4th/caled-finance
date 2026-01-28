/** @type {import('next').NextConfig} */
const nextConfig = {
  // Security configurations
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
        pathname: '**',
      },
    ],
  },
  
  // Mongoose compatibility
  experimental: {
    serverComponentsExternalPackages: ['mongoose', 'mongodb'],
  },
  
  // Ignore during build
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

module.exports = nextConfig;
