import React from "react";
import SubsystemsConfiguration from "../../shared/SubsystemsConfiguration";
import SystemService from "../../../services/SystemService";
import usePageTitle from "../../../util/UsePageTitle";

const systemService = new SystemService();

export default function SubsystemsPage() {

  usePageTitle("Subsystems");

  return (
    <div>
      <div className="fi-row">
        <div className="fi-col-10">
          <h1>Subsystems</h1>
        </div>

        <div className="fi-col-2">
          <a href="https://go.nzyme.org/subsystems" className="fi-float-end fi-btn fi-btn-ghost">Help</a>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12 fi-col-8">
          <div className="fi-card">
            <div className="fi-card-body">
              <h3>Subsystem Configuration</h3>

              <p>
                This setting governs subsystem availability across the entire Nzyme cluster. <strong>You can also
                configure subsystems at the organization and tenant levels</strong>, with the higher-level configuration
                taking precedence.
              </p>

              <SubsystemsConfiguration dbUpdateCallback={systemService.updateSubsystemsConfiguration} />
            </div>
          </div>
        </div>
      </div>

    </div>
  )

}