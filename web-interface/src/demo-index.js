/*
 * Demo entry point.
 *
 * The production entry with the demo backend installed first. Only
 * `npm run demo` and `npm run build:demo` use it (vite.config.js); the
 * production bundle does not reference this file, so none of the fixture
 * data ships to real nodes.
 */
import './demo/install'

import './index'
