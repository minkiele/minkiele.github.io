/** @typedef {import('next').NextConfig} NextConfig */

const CopyPlugin = require('copy-webpack-plugin');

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

const {
  PHASE_PRODUCTION_BUILD,
  PHASE_DEVELOPMENT_SERVER,
} = require('next/constants');

const { globSync: glob } = require('glob');

/**
 * @param {string} phase
 * @returns {NextConfig}
 */
module.exports = async (phase) => {
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) {
    return {
      ...nextConfigWidthMdx,
      distDir: '../../out',
      env: {
        // Every time we build the app invalidate the request for Discogs API
        NEXT_BUILD_TIMESTAMP: new Date().toISOString(),
      },
      webpack: (config, options) => {
        if (!options.isServer) {
          const { GenerateSW } = require('workbox-webpack-plugin');
          const SW_NEXT_BUILD_TIMESTAMP = new Date().getTime().toString(36);
          config.plugins.push(
            new CopyPlugin({
              patterns: [
                {
                  from: `${__dirname}/data/service-worker.js`,
                  to: `${__dirname}/public/service-worker.js`,
                  transform: (content) =>
                    content
                      .toString()
                      .replace(
                        'SW_NEXT_BUILD_TIMESTAMP',
                        SW_NEXT_BUILD_TIMESTAMP
                      )
                      .replace(
                        'PHASE_PRODUCTION_BUILD',
                        phase === PHASE_PRODUCTION_BUILD
                      ),
                },
              ],
            })
          );
          if (phase === PHASE_PRODUCTION_BUILD) {
            config.plugins.push(
              new GenerateSW({
                swDest: `${__dirname}/public/service-worker-${SW_NEXT_BUILD_TIMESTAMP}.js`,
                exclude: [
                  /\.map$/i,
                  /manifest\.js(on)?$/i,
                  /service-worker\.js$/,
                ],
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
