import type { NextConfig } from "next";

const backend = process.env.BACKEND_URL ?? "http://localhost:8080";

const config: NextConfig = {
  // The browser calls /api on the same origin; Next.js forwards it to Spring Boot, so no CORS setup is needed.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${backend}/api/:path*` }];
  },
  turbopack: { root: __dirname },
};

export default config;
