import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["192.168.220.33", "*.local", "localhost"],

  // The mail libraries open plain network connections, so they stay outside the bundle.
  serverExternalPackages: ["nodemailer", "imapflow", "mailparser"],

  experimental: {
    // Tree-shake icon and animation imports so only used components are bundled
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },

  // The lead finder is paused: no new sign-ups or paid plans. Remove to reopen it.
  async redirects() {
    return [
      // Visitors in the UK get the UK home page. Vercel adds the country header. "/?site=uae" switches back.
      { source: "/", has: [{ type: "header", key: "x-vercel-ip-country", value: "GB" }], missing: [{ type: "query", key: "site" }], destination: "/uk", permanent: false },
      // Only its privacy page and terms stay, for people who used it.
      { source: "/lead-finder", destination: "/", permanent: false },
      { source: "/pricing", destination: "/", permanent: false },
      { source: "/signup", destination: "/", permanent: false },
      { source: "/training-institutes", destination: "/", permanent: false },
      { source: "/clinics", destination: "/", permanent: false },
    ];
  },

  async headers() {
    return [
      { source: "/outbox", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: [
              // ── Base restrictions ────────────────────────────────────────
              "default-src 'self'",
              // Next.js requires 'unsafe-inline' for inline bootstrapping scripts
              // and 'unsafe-eval' for dev-mode HMR / source map features.
              // These can be removed if migrating to strict CSP with nonces
              // (see next.config.ts experimental.strictCSP).
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              // Google Fonts styles + inline styles (required by Framer Motion)
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://api.fontshare.com",
              "font-src 'self' https://fonts.gstatic.com https://cdn.fontshare.com",
              // Google Maps tiles/static images + data/blob for images
              "img-src 'self' data: blob: https://*.googleapis.com https://*.googleusercontent.com https://maps.gstatic.com",
              // Supabase realtime, Google APIs, Dodo Payments, Upstash Redis
              "connect-src 'self' https://*.supabase.co https://*.googleapis.com https://api.dodopayments.com https://*.upstash.io wss://*.supabase.co",
              // No frames or objects allowed
              "frame-src 'none'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              // Report violations to our own endpoint by default; override
              // with CSP_REPORT_URI to point at an external collector instead.
              `report-uri ${process.env.CSP_REPORT_URI ?? "/api/csp-report"}`,
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
