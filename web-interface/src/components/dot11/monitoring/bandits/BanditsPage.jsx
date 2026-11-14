import {Link} from "react-router-dom";
import React from "react";
import BuiltinBanditsTable from "./BuiltinBanditsTable";
import SectionMenuBar from "../../../shared/SectionMenuBar";
import ApiRoutes from "../../../../util/ApiRoutes";
import {MONITORING_MENU_ITEMS} from "../Dot11MonitoringMenuItems";
import CustomBanditsTable from "./CustomBanditsTable";
import useSelectedTenant from "../../../system/tenantselector/useSelectedTenant";
import usePageTitle from "../../../../util/UsePageTitle";

export default function BanditsPage() {

  usePageTitle("Bandits");

  return (
      <React.Fragment>
        <div className="fi-row">
          <div className="fi-col-10">
            <SectionMenuBar items={MONITORING_MENU_ITEMS}
                            activeRoute={ApiRoutes.DOT11.MONITORING.BANDITS.INDEX} />
          </div>

          <div className="fi-col-2">
            <a href="https://go.nzyme.org/wifi-bandits" className="fi-btn fi-btn-ghost fi-float-end">Help</a>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12 fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Bandits</h3>

                <p className="fi-text-muted fi-mb-0">
                  All Nzyme taps are constantly looking for known attack platforms, called <i>bandits</i>. Once a bandit
                  is detected, an alarm is raised.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12 fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Built-In Bandits</h3>

                <p className="fi-text-muted">
                  The built-in bandits ship with Nzyme by default.
                </p>

                <BuiltinBanditsTable />
              </div>
            </div>
          </div>
        </div>

        <div className="fi-row fi-mt-3">
          <div className="fi-col-12 fi-col-6">
            <div className="fi-card">
              <div className="fi-card-body">
                <h3>Custom Bandits</h3>

                <p className="fi-text-muted">
                  You can define and manage your own bandit definitions.
                </p>

                <CustomBanditsTable />

                <Link to={ApiRoutes.DOT11.MONITORING.BANDITS.CREATE}
                   className="fi-btn fi-btn-sm fi-btn-ghost">
                  Create Custom Bandit
                </Link>
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
  )

}