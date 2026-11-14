import {Link} from "react-router-dom";
import React, { useEffect, useState } from 'react'
import TapsService from '../../../services/TapsService'
import TapsTable from './TapsTable'
import ApiRoutes from "../../../util/ApiRoutes";
import useSelectedTenant from "../tenantselector/useSelectedTenant";
import usePageTitle from "../../../util/UsePageTitle";

const tapsService = new TapsService()

function TapsPage () {

  usePageTitle("Taps");

  const [organizationId, tenantId] = useSelectedTenant();

  const [taps, setTaps] = useState(null)

  useEffect(() => {
    tapsService.findAllTaps(organizationId, tenantId, setTaps)
  }, [organizationId, tenantId])

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-10">
          <h1>Taps</h1>
        </div>
        <div className="fi-col-2">
          <Link to={ApiRoutes.SYSTEM.AUTHENTICATION.MANAGEMENT.TAPS.CREATE(organizationId, tenantId)}
             className="fi-btn fi-btn-light fi-float-end">
            Add Tap
          </Link>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <TapsTable taps={taps} />
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )
}

export default TapsPage
