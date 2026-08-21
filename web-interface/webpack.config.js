var path = require('path');
const HtmlWebPackPlugin = require("html-webpack-plugin");

const htmlPlugin = new HtmlWebPackPlugin({
  template: "./src/index.html",
  filename: "./index.html"
});

module.exports = {
  mode: "development",
  module: {
    rules: [
      {
        test: /\.js$|jsx/,
        exclude: /node_modules/,
        resolve: {
          extensions: [".js", ".jsx"]
        },
        use: {
          loader: "babel-loader"
        }
      },
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader"]
      }
    ],
  },
  output: {
    path: path.resolve(__dirname, 'build'),
    publicPath: '/',
    filename: 'static/js/[name].[chunkhash:8].js',
    chunkFilename: 'static/js/[name].[chunkhash:8].chunk.js',
    // Without this every build left its predecessors behind, and the
    // output directory grew a bundle per build.
    clean: true
  },

  optimization: {
    // Split dependencies out of the entry chunk so the browser can fetch
    // them in parallel and keep them cached across releases. Charts and
    // maps are pulled in on demand (see LazyPlot), which is what actually
    // keeps the initial chunk small.
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        plotly: {
          test: /[\\/]node_modules[\\/](plotly\.js|react-plotly\.js)[\\/]/,
          name: 'plotly',
          chunks: 'async',
          priority: 20
        },
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendor',
          priority: 10
        }
      }
    }
  },
  devServer: {
    historyApiFallback: {
      disableDotRule: true
    },
    client: {
      overlay: true
    }
  },
  plugins: [
    htmlPlugin
  ],
  ignoreWarnings: [
    {
      module: /react-datepicker/,
      message: /Critical dependency/,
    },
  ],
};
