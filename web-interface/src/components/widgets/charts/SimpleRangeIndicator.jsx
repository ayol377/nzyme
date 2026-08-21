import React from "react";
import Plot from './LazyPlot'
import { FiChart, fiAxis } from '../../../ds-ext'

function SimpleRangeIndicator(props) {

  const suffix = props.suffix ? props.suffix : undefined
  const valueformat = props.valueformat ? props.valueformat : undefined
  const tickformat = props.tickformat ? props.tickformat : undefined


  const data = [
    {
      domain: { x: [0, 1], y: [0, 1] },
      value: props.value,
      type: "indicator",
      mode: "gauge+number",
      number: { suffix: suffix, font: { ...FiChart.numFont, size: 34 }, valueformat: valueformat },
      gauge: {
        axis: { range: props.range, ticksuffix: suffix, tickformat: tickformat,
                tickfont: { size: 10, color: FiChart.faint }, tickcolor: FiChart.lines },
        bar: { color: FiChart.series[0], thickness: 0.7 },
        bgcolor: 'rgba(255, 255, 255, 0.05)',
        borderwidth: 0
      }
    }
  ]

  return (
      <Plot
          style={{ width: "100%", height: "225px" }}
          data={data}
          layout={{
            margin: { t: 0, b: 0, l: 40, r: 40 },
            font: FiChart.font,
            paper_bgcolor: FiChart.background,
            plot_bgcolor: FiChart.background
          }}
          config={{
            displayModeBar: false,
            autosize: true
          }}
          useResizeHandler
      />
  )

}

export default SimpleRangeIndicator;
