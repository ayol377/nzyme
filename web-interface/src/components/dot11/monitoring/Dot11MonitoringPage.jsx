import {Link} from "react-router-dom";
import React from "react";
import ApiRoutes from "../../../util/ApiRoutes";
import MonitoredNetworksTable from "./MonitoredNetworksTable";
import SectionMenuBar from "../../shared/SectionMenuBar";
import {MONITORING_MENU_ITEMS} from "./Dot11MonitoringMenuItems";
import usePageTitle from "../../../util/UsePageTitle";

function Dot11MonitoringPage() {

  usePageTitle("WiFi Monitoring");

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-10">
          <SectionMenuBar items={MONITORING_MENU_ITEMS}
                          activeRoute={ApiRoutes.DOT11.MONITORING.INDEX} />
        </div>

        <div className="fi-col-2">
          <a href="https://go.nzyme.org/wifi-network-monitoring" className="fi-btn fi-btn-ghost fi-float-end">Help</a>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12 fi-col-6">
          <div className="fi-card">
            <div className="fi-card-body">
              <h3>All Monitored Networks</h3>

              <MonitoredNetworksTable />

              <Link to={ApiRoutes.DOT11.MONITORING.CREATE} className="fi-btn fi-btn-ghost fi-btn-sm">
                Create Monitored Network
              </Link>
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )
}

export default Dot11MonitoringPage;