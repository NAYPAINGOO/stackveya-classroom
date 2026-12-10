import type { NextConfig } from "next";
import { contentSecurityPolicy } from "./src/lib/csp";
const nextConfig: NextConfig = {
  // PGlite (in-browser PostgreSQL for the Tool Playground SQL sandbox): required by https://pglite.dev/docs/bundler-support
  transpilePackages: ["@electric-sql/pglite"],
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      // Only YouTube (privacy-enhanced), StackBlitz and Figma's embed domain may be framed.
      { key: "Content-Security-Policy", value: contentSecurityPolicy() },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }
    ] }];
  }
};
export default nextConfig;
