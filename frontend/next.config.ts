import type { NextConfig } from "next";

const API = process.env.WAYPOINT_API ?? "http://127.0.0.1:8000";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The rewrite proxy cuts requests off at 30 s by default (next/dist/server/lib/router-utils/proxy-request.js).
  // A Claude plan with live lookups can take longer, so allow 3 minutes.
  experimental: { proxyTimeout: 180_000 },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API}/api/:path*` }];
  },
};

export default nextConfig;
