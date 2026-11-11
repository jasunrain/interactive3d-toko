/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: the whole experience is one client-rendered page, so it can be
  // hosted on any static host (Vercel, Netlify, GitHub Pages, S3, ...).
  output: 'export',
  reactStrictMode: true,
  images: { unoptimized: true },
  transpilePackages: ['three'],
};

export default nextConfig;
