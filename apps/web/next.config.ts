import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  headers: async () => [
    {
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        // other sites cannot show the pages in a frame
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
      ],
    },
  ],
  // otherwise "next dev" keeps creating AGENTS.md
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // enables forbidden() and the 403 page
    authInterrupts: true,
  },
  turbopack: {
    rules: {
      '*.svg': {
        loaders: [
          {
            loader: '@svgr/webpack',
            options: { icon: true, svgProps: { 'aria-hidden': 'true' } },
          },
        ],
        as: '*.js',
      },
    },
  },
};

export default nextConfig;
