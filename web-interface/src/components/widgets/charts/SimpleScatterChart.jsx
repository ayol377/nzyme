import React from 'react'
import Plot from './LazyPlot'
import { FiChart, fiAxis } from '../../../ds-ext'
import { Absolute } from "../../shared/timerange/TimeRange";
import { useApplyTimeRange } from "../../shared/timerange/TimeRangeUrl";

class SimpleScatterChartBase extends React.Component {

  render () {
    const palette = FiChart.series

    const finalData = (this.props.series || []).map((s, i) => {
      return {
        name: s.name,
        x: s.x,
        y: s.y,
        text: s.text,
        hovertemplate: s.hovertemplate,
        type: 'scatter',
        mode: 'markers',
        marker: { color: palette[i % palette.length], size: 6, opacity: 0.8 }
      }
    })

    let xRange = undefined
    const timeRange = this.props.timeRange
    if (timeRange && timeRange.type === 'relative') {
      const now = new Date()
      xRange = [new Date(now.getTime() - timeRange.minutes * 60 * 1000), now]
    } else if (timeRange && timeRange.type === 'absolute') {
      xRange = [new Date(timeRange.from), new Date(timeRange.to)]
    }

    const interactive = Boolean(this.props.setTimeRange)

    return (
      <Plot
        style={{ width: '100%', height: '100%' }}
        data={finalData}
        layout={{
          height: this.props.height,
          font: FiChart.font,
          margin: { l: this.props.customMarginLeft ? this.props.customMarginLeft : 60, r: 0, b: 50, t: 25, pad: 0 },
          paper_bgcolor: FiChart.background,
          plot_bgcolor: FiChart.background,
          showlegend: finalData.length > 1,
          legend: { orientation: 'h', y: 1.15 },
          dragmode: interactive ? 'zoom' : false,
          hovermode: 'closest',
          hoverlabel: FiChart.hoverlabel,
          xaxis: fiAxis({
            fixedrange: !interactive,
            rangeslider: { visible: false },
            range: xRange
          }),
          yaxis: fiAxis({
            ticksuffix: this.props.ticksuffix ? this.props.ticksuffix : undefined,
            tickformat: this.props.tickformat ? this.props.tickformat : undefined,
            fixedrange: true,
            rangemode: 'tozero',
            title: this.props.yaxistitle
          })
        }}
        config={{
          showAxisDragHandles: false,
          displayModeBar: false,
          autosize: true,
          responsive: true,
          showTips: false,
          scrollZoom: false
        }}
        onRelayout={event => {
          if (this.props.setTimeRange) {
            const x0 = event['xaxis.range[0]']
            const x1 = event['xaxis.range[1]']
            if (x0 != null && x1 != null) {
              this.props.setTimeRange(Absolute(new Date(x0), new Date(x1)))
            }
          }}
        }
      />
    )
  }
}

function SyncingScatterChart (props) {
  const applyTimeRange = useApplyTimeRange(
    props.setTimeRange,
    props.urlKey || "timerange",
    props.doNotPersistTimeRange || false
  )

  return <SimpleScatterChartBase {...props} setTimeRange={applyTimeRange} />
}

function SimpleScatterChart (props) {
  if (props.setTimeRange) {
    return <SyncingScatterChart {...props} />
  }

  return <SimpleScatterChartBase {...props} />
}

export default SimpleScatterChart
