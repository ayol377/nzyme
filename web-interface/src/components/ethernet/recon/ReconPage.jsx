import React from "react";
import CardTitleWithControls from "../../shared/CardTitleWithControls";
import usePageTitle from "../../../util/UsePageTitle";

export default function ReconPage() {

  usePageTitle("Ethernet Recon");

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-12">
          <h1>Reconnaissance Activity</h1>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <CardTitleWithControls title="ARP Scans" />
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )

}