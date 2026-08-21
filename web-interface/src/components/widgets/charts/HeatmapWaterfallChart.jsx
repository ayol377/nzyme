import React from 'react'

import Plot from './LazyPlot'
import { FiChart, fiAxis } from '../../../ds-ext'

class HeatmapWaterfallChart extends React.Component {
  constructor (props) {
    super(props)

    this.state = {
      data: props.data
    }
  }

  componentWillReceiveProps (nextProps) {
    this.setState({ data: nextProps.data })
  }

  render () {
    const data = this.state.data


    const finalData = [
      {
        z: data.z,
        x: data.x,
        y: data.y,
        type: 'heatmap',
        hovertemplate: this.props.hovertemplate,
        showscale: false,
        colorscale: FiChart.heatmap,
      }
    ]

    const marginLeft = this.props.customMarginLeft ? this.props.customMarginLeft : 60
    const marginRight = this.props.customMarginRight ? this.props.customMarginRight : 60
    const marginTop = this.props.customMarginTop ? this.props.customMarginTop : 25
    const marginBottom = this.props.customMarginBottom ? this.props.customMarginBottom : 50

    return (
            <Plot
                style={{ width: '100%', height: this.props.height }}
                data={finalData}
                layout={{
                  height: this.props.height,
                  width: this.props.width,
                  font: FiChart.font,
                  margin: { l: marginLeft, r: marginRight, b: marginBottom, t: marginTop, pad: 0 },
                  title: { text: this.props.title },
                  paper_bgcolor: FiChart.background,
                  plot_bgcolor: FiChart.background,
                  showlegend: false,
                  dragmode: false,
                  clickmode: 'none',
                  hovermode: this.props.disableHover ? false : 'x',
                  hoverlabel: FiChart.hoverlabel,
                  xaxis: fiAxis({ visible: true, title: this.props.xaxistitle }),
                  yaxis: fiAxis({ visible: true, title: this.props.yaxistitle }),
                  shapes: this.props.layers ? this.props.layers.shapes : null,
                  annotations: this.props.annotations ? this.props.annotations : []
                }}
                config={{
                  displayModeBar: false,
                  autosize: true,
                  responsive: true
                }}
            />
    )
  }
}

export default HeatmapWaterfallChart
