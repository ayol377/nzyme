/*
 * Static demo build.
 *
 * Produces a self-contained bundle in build-demo/ that runs the whole
 * console against the fictional Northwind dataset — no nzyme node, no taps,
 * no database. Serve build-demo/ from the root of a static server with an
 * SPA fallback, so client-side routes resolve.
 */
const path = require('path')
const { merge } = require('webpack-merge')
const HtmlWebPackPlugin = require('html-webpack-plugin')
const CopyWebpackPlugin = require('copy-webpack-plugin')
const common = require('./webpack.config.js')

module.exports = async () => {
  const demo = merge(common, {
    mode: 'production',
    bail: true,
    entry: './src/demo-index.js',
    output: {
      path: path.resolve(__dirname, 'build-demo'),
      // Absolute, so deep links such as /public/d/<token> still resolve assets.
      publicPath: '/',
      filename: 'static/js/[name].[chunkhash:8].js',
      chunkFilename: 'static/js/[name].[chunkhash:8].chunk.js'
    },
    plugins: [
      new CopyWebpackPlugin({ patterns: [{ from: 'public/static', to: 'static' }] })
    ],

    devServer: {
      historyApiFallback: { disableDotRule: true },
      client: { overlay: true },

      setupMiddlewares: (middlewares, devServer) => {
        // Deliberately slow endpoint used by ?screenshot=<ms>. Headless
        // capture tools fire on the window load event, which lands before
        // the first data round-trip resolves; the demo pulls in this image
        // to hold load open until the console has actually rendered.
        devServer.app.get('/__hold', (req, res) => {
          const ms = Math.min(parseInt(req.query.ms, 10) || 1500, 15000)

          setTimeout(() => {
            res.type('gif').send(Buffer.from(
              'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'
            ))
          }, ms)
        })

        return middlewares
      }
    }
  })

  // Replace the inherited index.html template with the demo one, which turns
  // demo mode on and resolves its assets relatively so the build can be
  // served from any path.
  demo.plugins = demo.plugins.filter((p) => !(p instanceof HtmlWebPackPlugin))
  demo.plugins.push(new HtmlWebPackPlugin({ template: './src/demo.html', filename: './index.html' }))

  return demo
}
