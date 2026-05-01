/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  transpilePackages: ['three'],
  // Required for Netlify deployment
  trailingSlash: false,
}

module.exports = nextConfig
