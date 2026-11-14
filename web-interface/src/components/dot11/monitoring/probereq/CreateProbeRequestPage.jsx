import React, {useState} from 'react';
import {Link, Navigate} from "react-router-dom";
import {toast} from "react-toastify";
import ApiRoutes from "../../../../util/ApiRoutes";
import Dot11Service from "../../../../services/Dot11Service";
import ProbeRequestForm from "./ProbeRequestForm";
import useSelectedTenant from "../../../system/tenantselector/useSelectedTenant";
import usePageTitle from "../../../../util/UsePageTitle";

const dot11Service = new Dot11Service();

export default function CreateProbeRequestPage() {

  usePageTitle("Create Monitored Probe Request");

  const [organizationId, tenantId] = useSelectedTenant();

  const [redirect, setRedirect] = useState(false);

  const create = (ssid, notes) => {
    dot11Service.createMonitoredProbeRequest(organizationId, tenantId, ssid, notes, () => {
      toast.success('Monitored probe request created.');
      setRedirect(true);
    });
  }

  if (redirect) {
    return <Navigate to={ApiRoutes.DOT11.MONITORING.PROBE_REQUESTS.INDEX} />
  }

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-7">
            <nav aria-label="breadcrumb">
              <ol className="fi-breadcrumb">
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.DOT11.OVERVIEW}>WiFi</Link></li>
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.DOT11.MONITORING.INDEX}>Monitoring</Link></li>
                <li className="fi-breadcrumb-item"><Link to={ApiRoutes.DOT11.MONITORING.PROBE_REQUESTS.INDEX}>Probe Requests</Link></li>
                <li className="fi-breadcrumb-item active" aria-current="page">Create</li>
              </ol>
            </nav>
          </div>

          <div className="fi-col-5">
            <span className="fi-float-end">
              <Link className="fi-btn fi-btn-light" to={ApiRoutes.DOT11.MONITORING.PROBE_REQUESTS.INDEX}>Back</Link>
            </span>
          </div>
        </div>

        <div className="fi-row">
          <div className="fi-col-12">
            <h1>
              Create new Monitored Probe Request
            </h1>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>New Monitored Probe Request</h3>

                <ProbeRequestForm submitText="Create Monitored Probe Request" onSubmit={create} />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}