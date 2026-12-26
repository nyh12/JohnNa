import type { NextConfig } from "next";

const supabase = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL) : null;
const dev = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  // Static pages cannot carry a per-request nonce, so Next's inline bootstrap needs 'unsafe-inline'.
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${supabase ? ` ${supabase.origin}` : ""}`,
  "font-src 'self'",
  `connect-src 'self'${dev ? " ws:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: supabase ? [new URL("/storage/v1/object/public/media/**", supabase)] : [],
  },
  experimental: {
    serverActions: { bodySizeLimit: "9mb" },
    // Korean pages have no /ko prefix, so guessing routes from the address prefetches pages that do not exist.
    optimisticRouting: false,
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: csp },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        { key: "Strict-Transport-Security", value: "max-age=31536000" },
      ],
    },
  ],
};

export default nextConfig;
