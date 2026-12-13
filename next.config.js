/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  generateBuildId: async () => {
    return 'build-' + Date.now();
  },
  // Radar TalentFlux (outil de prospection, fichiers statiques dans public/admin/radar)
  async rewrites() {
    return [{ source: "/admin/radar", destination: "/admin/radar/index.html" }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "aaknzniigmmrdjlakiry.supabase.co",
      },
    ],
  },
};
module.exports = nextConfig;
