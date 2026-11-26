/** @typedef {import('next').NextConfig} NextConfig */

/**
 * @type NextConfig
 */
const nextConfig = {
  pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
  reactStrictMode: true,
  output: 'export',
  images: {
    unoptimized: true,
  },
};

const withMdx = require('@next/mdx')({
  extension: /\.mdx?$/,
  options: {
    remarkPlugins: [require('./remark/remarkPluginRemoveH1')],
  },
});

const nextConfigWidthMdx = withMdx(nextConfig);

const { PHASE_PRODUCTION_BUILD } = require('next/constants');

const { globSync: glob } = require('glob');

/**
 * @param {string} phase
 * @returns {NextConfig}
 */
module.exports = async (phase) => {
  if (phase === PHASE_PRODUCTION_BUILD) {
    return {
      ...nextConfigWidthMdx,
      distDir: '../../out',
      env: {
        // Every time we build the app invalidate the request for Discogs API
        NEXT_BUILD_TIMESTAMP: new Date().toISOString(),
      },
      compiler: {
        reactRemoveProperties,
      },
      webpack: (config, options) => {
        if (!options.isServer) {
          const { GenerateSW } = require('workbox-webpack-plugin');
          config.plugins.push(
            new GenerateSW({
              swDest: `${__dirname}/public/service-worker.js`,
              exclude: [/\.map$/i, /manifest\.js(on)?$/i],
              additionalManifestEntries: glob('assets/**/*', {
                cwd: `${__dirname}/public`,
              }).map((entry) => `/${entry}`),
              runtimeCaching: [
                {
                  handler: 'CacheFirst',
                  urlPattern: /^https:\/\/i\.discogs\.com\/.+\.jpeg$/,
                  options: {
                    cacheName: 'discogs-cache',
                    plugins: [
                      {
                        // Unfortunately we can't use CacheableResponsePlugin
                        // provided out of the box by Workbox because it will break the build
                        cacheWillUpdate: async ({ response }) =>
                          response.status === 0 || response.status === 200
                            ? response
                            : undefined,
                      },
                    ],
                  },
                },
              ],
              // Deactivate old SW and re-activate the current version as soon as it gets activated
              clientsClaim: true,
            })
          );
        }
        if (nextConfigWidthMdx.webpack) {
          return nextConfigWidthMdx.webpack(config, options);
        }
        return config;
      },
    };
  }
  return nextConfigWidthMdx;
};
