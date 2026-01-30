/** @type {import('next').NextConfig} */
const nextConfig = {
  // Increase static page generation timeout
  staticPageGenerationTimeout: 300,
  
  // Skip type checking during build
  typescript: {
    ignoreBuildErrors: true,
  },
  
  // Skip linting during build
  eslint: {
    ignoreDuringBuilds: true,
  },
  
  // Disable React strict mode
  reactStrictMode: false,
  
  // Configure images
  images: {
    unoptimized: true,
  },
  
  // Suppress source map generation for production
  productionBrowserSourceMaps: false,
  
  // Enable standalone output
  output: 'standalone',
  
  // Disable powered by header
  poweredByHeader: false,
  
  // Compress
  compress: true,
  
  // Configure headers
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          }
        ]
      }
    ]
  }
}

module.exports = nextConfig