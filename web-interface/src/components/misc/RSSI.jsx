import React from 'react'

class RSSI extends React.Component {
  render () {
    const rssi = this.props.rssi

    let color
    if (rssi >= -60) {
      color = 'fi-text-ok'
    } else if (rssi >= -70) {
      color = 'fi-text-warn'
    } else {
      color = 'fi-text-danger'
    }

    return (
            <span className={color}>{rssi} dBm</span>
    )
  }
}

export default RSSI
