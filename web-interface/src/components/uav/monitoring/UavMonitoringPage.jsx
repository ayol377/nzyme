import React from "react";
import CardTitleWithControls from "../../shared/CardTitleWithControls";
import UavAlertSettings from "./UavAlertSettings";
import useSelectedTenant from "../../system/tenantselector/useSelectedTenant";
import usePageTitle from "../../../util/UsePageTitle";

export default function UavMonitoringPage() {

  usePageTitle("UAV Monitoring");

  const [organizationId, tenantId] = useSelectedTenant();

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-10">
            <h1>Unmanned Aerial Vehicle (UAV) Monitoring</h1>
          </div>

          <div className="fi-col-2 fi-text-end">
            <a href="https://go.nzyme.org/uav-monitoring" className="fi-btn fi-btn-ghost">Help</a>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12 fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <CardTitleWithControls title="Alert Settings" />

                <UavAlertSettings organizationId={organizationId} tenantId={tenantId} />
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
 )

}