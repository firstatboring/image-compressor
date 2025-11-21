/** @type {import('next').NextConfig} */
const nextConfig = {
  api: {
    bodyParser: false,
    responseLimit: false,
  },
  experimental: {
    serverComponentsExternalPackages: ['fluent-ffmpeg'],
  },
}

module.exports = nextConfig
