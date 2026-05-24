import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "*.mzstatic.com" }],
  },
  // webpack: (config) => {
  //   config.watchOptions = { poll: 1000, aggregateTimeout: 300 }
  //   return config
  // },
  allowedDevOrigins: ['192.168.1.5'],
}

export default nextConfig
