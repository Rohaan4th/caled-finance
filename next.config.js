// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  experimental: {
    serverComponentsExternalPackages: ['mongoose'],
  },
  // For Vercel deployment
  output: 'standalone',
  // Handle MongoDB connection in serverless
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push('@aws-sdk/signature-v4-crt');
    }
    return config;
  },
};

module.exports = nextConfig;