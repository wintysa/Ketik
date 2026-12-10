/** @type {import('next').NextConfig} */
const nextConfig = {
  // URL ala Medium: /@username dan /@username/judul-tulisan
  async rewrites() {
    return [
      { source: '/@:username/:slug', destination: '/u/:username/:slug' },
      { source: '/@:username', destination: '/u/:username' },
    ];
  },
};
export default nextConfig;
