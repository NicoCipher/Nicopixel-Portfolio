import type { NextConfig } from "next";

import { existsSync, readFileSync } from 'node:fs'

const nextConfig: NextConfig = {
  outputFileTracingIncludes: { '/share/**': ['./public/brand/logo-black.svg'] },
  env: {
    NEXT_PUBLIC_ARTWORK: existsSync('.artwork.json') ? readFileSync('.artwork.json', 'utf8') : '{}',
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ghkpnzvyxykhkpwyolyp.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/((?!sitemap\\.xml|robots\\.txt).*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
          { key: 'Origin-Agent-Cluster', value: '?1' },
          { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' https://app.cal.com https://va.vercel-scripts.com https://*.vercel-scripts.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://ghkpnzvyxykhkpwyolyp.supabase.co https://app.cal.com",
              "connect-src 'self' https://ghkpnzvyxykhkpwyolyp.supabase.co https://app.cal.com https://*.vercel-insights.com",
              "frame-src 'self' https://app.cal.com",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'self'",
              "upgrade-insecure-requests",
            ].join('; '),
          },
        ],
      },
      {
        source: '/artwork/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }],
      },
      {
        // Stricter caching for admin — never cache admin pages
        source: '/admin/:path*',
        headers: [
          { key: 'Cache-Control', value: 'no-store, no-cache, must-revalidate, proxy-revalidate' },
          { key: 'Pragma', value: 'no-cache' },
          { key: 'Expires', value: '0' },
        ],
      },
    ]
  },
};

export default nextConfig;
