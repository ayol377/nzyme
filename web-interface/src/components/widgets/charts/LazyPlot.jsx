import React, { Suspense } from 'react'
import { Spinner } from '../../../ds-ext'

/*
 * Plotly, loaded on demand.
 *
 * plotly.js is by far the largest thing this application depends on, and a
 * static import put all of it in the initial bundle — so the console could
 * not paint until it had parsed, whether or not the page showed a chart.
 * Importing it through React.lazy moves it into its own chunk that is
 * fetched the first time a chart actually renders.
 *
 * Chart components use this exactly as they used `Plot` before.
 */
// react-plotly.js is CommonJS; depending on the bundler's interop the
// component arrives as the namespace's default or as default.default.
const Plot = React.lazy(() => import('react-plotly.js').then((m) => ({ default: m.default.default || m.default })))

/** Holds the chart's space while the chunk arrives, so layout does not jump. */
function PlotFallback ({ style }) {
  const height = (style && style.height) || '100%'

  return (
    <div style={{ display: 'grid', placeItems: 'center', width: '100%', height, minHeight: 60 }}>
      <Spinner />
    </div>
  )
}

export default function LazyPlot (props) {
  return (
    <Suspense fallback={<PlotFallback style={props.style} />}>
      <Plot {...props} />
    </Suspense>
  )
}
