/** @type {import('next').NextConfig} */
const nextConfig = {
  // the first song is the front door of Sing Along Nihongo
  redirects: async () => [{ source: "/sing", destination: "/sing/yuki", permanent: false }],
}

export default nextConfig
