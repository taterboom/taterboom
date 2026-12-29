/** @type {import('next').NextConfig} */
const nextConfig = {
  // the first song is the front door of Sing Along Nihongo
  redirects: async () => ["", "/ja", "/zh"].map((l) => ({ source: `${l}/sing`, destination: `${l}/sing/yuki`, permanent: false })),
}

export default nextConfig
