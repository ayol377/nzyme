import React from 'react'

import Plot from './LazyPlot'
import { FiChart, fiAxis } from '../../../ds-ext'
import {Absolute} from "../../shared/timerange/TimeRange";

class MultiLineChart extends React.Component {
  constructor (props) {
    super(props)

    this.state = {
      data: props.data,
    }
  }

  componentWillReceiveProps (nextProps) {
    this.setState({ data: nextProps.data })
  }

  render () {
    const data = this.state.data
    const seriesNames = this.props.seriesNames || {};

    const defaultPalette = FiChart.series

    let finalData = this.props.finalData
    if (!finalData) {
      finalData = []

      Object.keys(data).forEach((seriesName, index) => {
        const xs = []
        const ys = []

        Object.keys(data[seriesName]).forEach((key) => {
          xs.push(new Date(key))
          ys.push(data[seriesName][key])
        })

        const displayName = seriesNames[seriesName] || seriesName;

        finalData.push({
          name: displayName,
          x: xs,
          y: ys,
          type: 'scatter',
          mode: this.props.scattermode ? this.props.scattermode : 'lines',
          marker: { size: 3 },
          line: {
            width: this.props.lineWidth ? this.props.lineWidth : 2,
            shape: 'linear',
            color: this.props.colors?.[seriesName] || defaultPalette[index % defaultPalette.length]
          }
        })
      })
    }

    let allTimestamps = []
    finalData.forEach(trace => {
      allTimestamps = allTimestamps.concat(trace.x.map(d => d.getTime()))
    })

    let xRange = undefined
    if (allTimestamps.length > 1) {
      const bufferMs = 5 * 60 * 1000 // optional
      const min = new Date(Math.min(...allTimestamps) - bufferMs)
      const max = new Date(Math.max(...allTimestamps) + bufferMs)
      xRange = [min, max]
    }

    const marginLeft = this.props.customMarginLeft ? this.props.customMarginLeft : 25
    const marginRight = this.props.customMarginRight ? this.props.customMarginRight : 0
    const marginTop = this.props.customMarginTop ? this.props.customMarginTop : 25
    const marginBottom = this.props.customMarginBottom ? this.props.customMarginBottom : 50


    return (
        <Plot
            style={{ width: '100%', height: '100%' }}
            data={finalData}
            layout={{
              height: this.props.height,
              width: this.props.width,
              font: FiChart.font,
              margin: { l: marginLeft, r: marginRight, b: marginBottom, t: marginTop, pad: 0 },
              title: { text: this.props.title },
              paper_bgcolor: FiChart.background,
              plot_bgcolor: FiChart.background,
              showlegend: true,
              dragmode: this.props.setTimeRange ? 'zoom' : false,
              clickmode: 'none',
              hovermode: this.props.disableHover ? false : 'x',
              hoverlabel: FiChart.hoverlabel,
              barmode: 'stack',
              boxgap: 0,
              xaxis: fiAxis({
                fixedrange: false,
                rangeslider: { visible: false },
                title: this.props.xaxistitle,
                range: xRange
              }),
              yaxis: fiAxis({
                ticksuffix: this.props.ticksuffix ? this.props.ticksuffix : undefined,
                tickformat: this.props.tickformat ? this.props.tickformat : undefined,
                fixedrange: true,
                title: this.props.yaxistitle
              }),
              annotations: this.props.annotations ? this.props.annotations : [],
              shapes: this.props.shapes
            }}
            config={{
              showAxisDragHandles: false,
              displayModeBar: false,
              autosize: true,
              responsive: true,
              showTips: false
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

export default MultiLineChart
