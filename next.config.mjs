/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // the Charts tab reads the committed Find Us snapshots with fs at render time
  outputFileTracingIncludes: {
    "/": ["./data/snapshots/*/sites.tesla-customer-owned.json", "./data/sites.tesla-customer-owned.json"],
    "/opengraph-image": ["./src/lib/og-ground.png", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-normal.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-italic.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-500-normal.woff"],
    "/twitter-image": ["./src/lib/og-ground.png", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-normal.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-italic.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-500-normal.woff"],
    "/operators/opengraph-image": ["./src/lib/og-ground.png", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-normal.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-italic.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-500-normal.woff"],
    "/operators/twitter-image": ["./src/lib/og-ground.png", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-normal.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-italic.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-500-normal.woff"],
    "/operators/[slug]/opengraph-image": ["./src/lib/og-ground.png", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-normal.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-italic.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-500-normal.woff"],
    "/operators/[slug]/twitter-image": ["./src/lib/og-ground.png", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-normal.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-600-italic.woff", "./node_modules/@fontsource/fraunces/files/fraunces-latin-500-normal.woff"],
  },
  // the old standalone pages now live as tabs on the one-page tracker
  async redirects() {
    return [
      { source: "/map", destination: "/#dashboard", permanent: true },
      { source: "/size", destination: "/#charts", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "media.beehiiv.com" }],
  },
};
export default nextConfig;
