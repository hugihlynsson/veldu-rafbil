import type { NextConfig } from 'next'

import { filterUrlKeys } from './modules/list/filters'
import { sortingUrlKeys } from './modules/list/sorting'
import { viewUrlKeys } from './modules/list/view'
import { deviceSizes, imageSizes } from './modules/photos/photoWidths'

// Every parameter that changes what the list shows, or how, read from the
// tables nuqs reads, so a new filter is rendered per request and cached at the
// CDN without being listed here
const listQueryKeys = [
  ...Object.values(sortingUrlKeys),
  ...Object.values(filterUrlKeys),
  ...Object.values(viewUrlKeys),
]

// One rule per key, as the conditions within a rule must all hold
const listQueryRules = listQueryKeys.map((key) => ({
  source: '/',
  has: [{ type: 'query' as const, key }],
}))

export const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
]

const nextConfig: NextConfig = {
  reactCompiler: true,
  experimental: {
    // Turned off, the compiler falls back to babel-plugin-react-compiler,
    // which is no longer installed
    turbopackRustReactCompiler: true,
  },
  images: {
    loader: 'custom',
    loaderFile: './modules/photos/photoLoader.ts',
    deviceSizes,
    imageSizes,
    // Vercel's optimizer still answers, though nothing here asks it, so it is
    // left no photo to spend its allowance on. Without the list it takes any.
    localPatterns: [],
  },
  // The share images' fonts, read from disk; their photos come from the CDN
  outputFileTracingIncludes: {
    '/mynd/**': ['./app/fonts/*-og.woff'],
  },
  async redirects() {
    return [
      {
        source: '/notadir',
        destination: '/',
        permanent: true,
      },
      // Only ever reached through the rewrite below, which redirects do not
      // see; asked for by name, it is the list at its one address
      {
        source: '/with-query',
        destination: '/',
        permanent: true,
      },
      // Widths dropped on 30 December 2026, which a page opened before then
      // still asks for; can go in February
      {
        source: '/photos/:width(1206|1320)/:photo',
        destination: '/photos/1082/:photo',
        permanent: false,
      },
    ]
  },
  async headers() {
    return [
      // frame-ancestors alone rather than a whole policy, which would need a
      // nonce for Next's inline scripts and the analytics script
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      // A photo's address stays the same when it is replaced, so a browser
      // asks again after a day, showing the one it has meanwhile
      {
        source: '/photos/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      // Next marks the rewritten page uncacheable, but its HTML depends on
      // nothing but the URL and the deployment, which is part of Vercel's
      // cache key. This header reaches only Vercel's CDN, so the browser still
      // revalidates and no cache downstream outlives a deploy.
      ...listQueryRules.map((rule) => ({
        ...rule,
        headers: [
          { key: 'Vercel-CDN-Cache-Control', value: 'max-age=31536000' },
        ],
      })),
    ]
  },
  async rewrites() {
    return {
      // Before the static / is served
      beforeFiles: listQueryRules.map((rule) => ({
        ...rule,
        destination: '/with-query',
      })),
      afterFiles: [],
      fallback: [],
    }
  },
}

export default nextConfig
