/** @type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // COOP помогает изоляции origin (актуально для безопасности)
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // базовое ограничение фич браузера
  {
    key: "Permissions-Policy",
    value: "geolocation=(), camera=(), microphone=(), payment=()"
  },
  // HSTS имеет смысл только на HTTPS (в prod)
  ...(isProd
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]
    : [])
];

const nextConfig = {
  eslint: { ignoreDuringBuilds: true },

  reactStrictMode: true,

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders
      }
    ];
  }
};

export default nextConfig;
