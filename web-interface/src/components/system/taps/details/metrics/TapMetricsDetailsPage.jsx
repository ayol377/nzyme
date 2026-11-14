import React, { useEffect, useState } from 'react'
import {Link, useParams} from 'react-router-dom'
import ApiRoutes from '../../../../../util/ApiRoutes'
import TapInactiveWarning from '../TapInactiveWarning'
import TapsService from '../../../../../services/TapsService'
import LoadingSpinner from '../../../../misc/LoadingSpinner'
import TapMetricsChartProxy from './TapMetricsChartProxy'
import usePageTitle from "../../../../../util/UsePageTitle";

const tapsService = new TapsService()

function fetchData (uuid, setTap) {
  tapsService.findTap(uuid, setTap)
}

function TapMetricsDetailsPage () {

  usePageTitle("Tap Metrics");

  const { uuid, metricType, metricName } = useParams()

  const [tap, setTap] = useState(null)

  useEffect(() => {
    fetchData(uuid, setTap)
    const id = setInterval(() => fetchData(uuid, setTap), 5000)
    return () => clearInterval(id)
  }, [uuid, setTap])

  if (!tap) {
    return <LoadingSpinner />
  }

  return (
        <div>
            <div className="fi-row">
                <div className="fi-col-10">
                    <nav aria-label="breadcrumb">
                        <ol className="fi-breadcrumb">
                            <li className="fi-breadcrumb-item"><Link to={ApiRoutes.SYSTEM.TAPS.INDEX}>Taps</Link></li>
                            <li className="fi-breadcrumb-item" aria-current="page">
                                <Link to={ApiRoutes.SYSTEM.TAPS.DETAILS(tap.uuid)}>{tap.name}</Link>
                            </li>
                            <li className="fi-breadcrumb-item" aria-current="page">Metrics</li>
                            <li className="fi-breadcrumb-item active" aria-current="page">{metricName}</li>
                        </ol>
                    </nav>
                </div>
                <div className="fi-col-2">
                    <Link className="fi-btn fi-btn-light fi-float-end" to={ApiRoutes.SYSTEM.TAPS.DETAILS(tap.uuid)}>Back</Link>
                </div>
            </div>

            <div className="fi-row">
                <h1>Tap &quot;{tap.name}&quot; / Metric &quot;{metricName}&quot; <small>Type: {metricType}/average</small></h1>
            </div>

            <TapInactiveWarning tap={tap} />

            <div className="fi-row fi-mt-3">
                <div className="fi-col-12">
                    <div className="fi-card">
                        <div className="fi-card-body">
                            <h3>Chart</h3>

                            <TapMetricsChartProxy type={metricType} name={metricName} tapUuid={tap.uuid} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
  )
}

export default TapMetricsDetailsPage
