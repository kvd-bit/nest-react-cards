import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactCompiler: true,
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
