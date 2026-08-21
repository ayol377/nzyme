import React from 'react'
import { Loading } from '../../ds-ext'

function LoadingSpinner (props) {
  if (props.show !== undefined && props.show === false) {
    return null
  }

  return <Loading>{props.children ? props.children : 'Loading'}</Loading>
}

export default LoadingSpinner
