import type { NextConfig } from "next";

/**
 * Baseline security headers (AGENTS.md §7). A script-src CSP is deferred:
 * a strict one needs nonces (forces dynamic rendering) — revisit once
 * third-party providers (analytics, bot challenge) are chosen.
 * HSTS is added after HTTPS on the final domain is verified.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  {
    key: "Content-Security-Policy",
    value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  },
];

const nextConfig: NextConfig = {
  devIndicators: false,
  // Dev-only: lets a Cloudflare quick tunnel (cloudflared) load dev assets/HMR.
  allowedDevOrigins: ["*.trycloudflare.com"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  async redirects() {
    return [
      {
        source: "/shop/customised-gift-cards",
        destination: "/shop?format=paper",
        permanent: true,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;

