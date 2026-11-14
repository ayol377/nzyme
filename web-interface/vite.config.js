/*
 * Build and dev server for the web interface.
 *
 *   npm start           dev server against a real node (port 8080)
 *   npm run build       production bundle into build/, which mvn package copies into the JAR
 *   npm run demo        dev server on the fictional demo dataset, no backend
 *   npm run build:demo  static demo bundle into build-demo/
 *
 * The UI is built on IQSOC's component library, which is not part of this
 * repository: `@/` resolves to that library's src/ directory, read from
 * IQ_UI_PATH (default ~/Projects/IQSOC/web/ui/src). Its npm dependencies are
 * pinned in this package.json and deduplicated below, so the library's files
 * resolve React and friends from this node_modules, never from the library's.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const here = path.dirname(fileURLToPath(import.meta.url))
const pkg = JSON.parse(fs.readFileSync(path.join(here, 'package.json'), 'utf8'))

const iqUi = path.resolve(process.env.IQ_UI_PATH || path.join(os.homedir(), 'Projects/IQSOC/web/ui/src'))
if (!fs.existsSync(path.join(iqUi, 'theme.css'))) {
  throw new Error(`IQ UI library not found at ${iqUi}. Set IQ_UI_PATH to the library's src/ directory.`)
}

/* Demo mode: the same index.html with the demo entry point and a config
   that turns the fixture backend on. */
const DEMO_CONFIG = `<script type="text/javascript" data-app-config>
      window.appConfig = {
        // Demo mode answers every request from a fixed fictional dataset.
        // Nothing is sent anywhere; this URI is never contacted.
        demoMode: true,
        nzymeApiUri: "/api",
        assetsUri: "/"
      }
    </script>`

function demoHtml () {
  return {
    name: 'nzyme-demo-html',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html
        .replace(/<script type="text\/javascript" data-app-config>[\s\S]*?<\/script>/, DEMO_CONFIG)
        .replace('/src/index.jsx', '/src/demo-index.js')
        .replace('<title>Nzyme</title>', '<title>Nzyme — Demo</title>')
    },

    // Deliberately slow endpoint used by ?screenshot=<ms>. Headless capture
    // tools fire on the window load event, which lands before the first data
    // round-trip resolves; the demo pulls in this image to hold load open
    // until the console has actually rendered.
    configureServer (server) {
      server.middlewares.use('/__hold', (req, res) => {
        const ms = Math.min(parseInt(new URL(req.url, 'http://x').searchParams.get('ms'), 10) || 1500, 15000)
        setTimeout(() => {
          res.setHeader('Content-Type', 'image/gif')
          res.end(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'))
        }, ms)
      })
    }
  }
}

/*
 * The node does not serve the built index.html. IndexHtmlGenerator renders
 * its own page and reads build/asset-manifest.json to learn which files to
 * link: a flat map whose values are "/static/js/<file>" and
 * "/static/css/<file>". Only the entry module and the CSS it needs on first
 * paint are listed; the entry loads every other chunk itself, by relative
 * import.
 */
function assetManifest () {
  return {
    name: 'nzyme-asset-manifest',
    apply: 'build',
    generateBundle (_options, bundle) {
      const files = new Set()
      const visit = (name, seen = new Set()) => {
        if (seen.has(name)) return
        seen.add(name)
        const chunk = bundle[name]
        chunk.viteMetadata?.importedCss.forEach((css) => files.add(css))
        chunk.imports.forEach((dep) => visit(dep, seen))
      }

      Object.values(bundle)
        .filter((chunk) => chunk.type === 'chunk' && chunk.isEntry)
        .forEach((chunk) => {
          files.add(chunk.fileName)
          visit(chunk.fileName)
        })

      const manifest = Object.fromEntries([...files].map((file) => [path.basename(file), '/' + file]))
      this.emitFile({ type: 'asset', fileName: 'asset-manifest.json', source: JSON.stringify(manifest, null, 2) })
    }
  }
}

export default defineConfig(({ mode }) => {
  const demo = mode === 'demo'

  return {
    plugins: [react(), tailwindcss(), assetManifest(), ...(demo ? [demoHtml()] : [])],

    resolve: {
      alias: { '@': iqUi },
      dedupe: Object.keys(pkg.dependencies)
    },

    server: {
      port: 8080,
      fs: { allow: [here, iqUi] }
    },

    // The node serves the bundle under <prefix>/assets/, wherever the prefix
    // is, so production URLs between built files are relative. The demo is
    // served from the root of a static host and deep links such as
    // /public/d/<token> must still find their assets, so it stays absolute.
    experimental: demo ? {} : { renderBuiltUrl: () => ({ relative: true }) },

    build: {
      outDir: demo ? 'build-demo' : 'build',
      emptyOutDir: true,
      chunkSizeWarningLimit: 6000,
      rolldownOptions: {
        output: {
          entryFileNames: 'static/js/[name].[hash].js',
          chunkFileNames: 'static/js/[name].[hash].chunk.js',
          assetFileNames: (asset) => (asset.names?.[0] || '').endsWith('.css')
            ? 'static/css/[name].[hash][extname]'
            : 'static/media/[name].[hash][extname]'
        }
      }
    }
  }
})
