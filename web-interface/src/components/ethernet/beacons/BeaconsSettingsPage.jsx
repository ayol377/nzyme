import React, {useContext} from "react";
import numeral from "numeral";
import {toast} from "react-toastify";
import useSelectedTenant from "../../system/tenantselector/useSelectedTenant";
import SectionMenuBar from "../../shared/SectionMenuBar";
import ApiRoutes from "../../../util/ApiRoutes";
import CardTitleWithControls from "../../shared/CardTitleWithControls";
import usePageTitle from "../../../util/UsePageTitle";
import {BEACONS_MENU_ITEMS} from "./BeaconsMenuItems";
import BeaconsConfiguration from "./BeaconsConfiguration";
import BeaconsService from "../../../services/ethernet/BeaconsService";
import {UserContext} from "../../../App";
import {userHasPermission} from "../../../util/Tools";

const beaconsService = new BeaconsService();

export default function BeaconsSettingsPage() {

  usePageTitle("Ethernet Beacons Settings");

  const [organizationId, tenantId] = useSelectedTenant();
  const user = useContext(UserContext);
  const canManage = userHasPermission(user, "ethernet_monitoring_manage");

  const onDeleteAll = (e) => {
    e.preventDefault();

    if (!confirm("Really delete ALL beacons of this tenant, including their check-in history and notes? " +
        "This cannot be undone. Beacons are detected again under new names if the devices keep calling out.")) {
      return;
    }

    beaconsService.deleteAllBeacons(organizationId, tenantId, (response) => {
      toast.success(numeral(response.data.deleted_count).format("0,0") + " beacons deleted.");
    });
  }

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-10">
          <SectionMenuBar items={BEACONS_MENU_ITEMS}
                          activeRoute={ApiRoutes.ETHERNET.BEACONS.SETTINGS} />
        </div>

        <div className="fi-col-2">
          <a href="https://go.nzyme.org/ethernet-beacons-config" className="fi-btn fi-btn-ghost fi-float-end">Help</a>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12 fi-col-6">
          <div className="fi-card">
            <div className="fi-card-body">
              <CardTitleWithControls title="Detection" />

              <p className="fi-text-muted fi-mb-2">
                Detection runs every minute and looks at all connections in the detection window. A device is
                beaconing when all of these hold for one destination:
              </p>
              <ul className="fi-text-muted">
                <li>it connected at least the minimum number of times,</li>
                <li>the median interval is above the minimum interval,</li>
                <li>and at least the minimum regularity share of its intervals stayed within the maximum jitter
                  around the median.</li>
              </ul>
              <p className="fi-text-muted fi-mb-0">
                Larger windows find slower beacons but need the raw data to be retained that long.
              </p>

              <BeaconsConfiguration organizationId={organizationId} tenantId={tenantId} section="detection" />
            </div>
          </div>
        </div>

        <div className="fi-col-12 fi-col-6">
          <div className="fi-card">
            <div className="fi-card-body">
              <CardTitleWithControls title="Data Sources" />

              <p className="fi-text-muted fi-mb-2">Which traffic is analyzed for beacons, and how check-ins are grouped:</p>
              <ul className="fi-text-muted">
                <li><strong>TLS</strong> beacons are grouped by server name.</li>
                <li><strong>SOCKS</strong> beacons by tunneled destination.</li>
                <li><strong>DNS</strong> beacons by registered domain.</li>
                <li><strong>Everything else</strong> by destination address and port.</li>
              </ul>
              <p className="fi-text-muted fi-mb-0">
                Protocol traffic that is periodic by design, like NTP and STUN, is always ignored.
              </p>

              <BeaconsConfiguration organizationId={organizationId} tenantId={tenantId} section="sources" />
            </div>
          </div>

          <div className="fi-card fi-mt-3">
            <div className="fi-card-body">
              <CardTitleWithControls title="Alerting" />

              <p className="fi-text-muted">
                Detection alerts raised by beacon detection. All beacon alerts are disabled by default. Alerts on
                suspicious and malicious activity require the beacon to be classified accordingly first.
              </p>

              <BeaconsConfiguration organizationId={organizationId} tenantId={tenantId} section="alerting" />
            </div>
          </div>

          {canManage ?
            <div className="fi-card fi-mt-3">
              <div className="fi-card-body">
                <CardTitleWithControls title="Delete All Beacons" slim={true} />

                <p>
                  Deletes every beacon of this tenant, including its check-in history and notes. Names and
                  classifications are lost. Device and asset data is not affected. Exclusions and the settings on
                  this page are kept. Beacons are detected again under new names if the devices keep calling out,
                  unless an exclusion matches them.
                </p>

                <button className="fi-btn fi-btn-sm fi-btn-danger" onClick={onDeleteAll}>Delete All Beacons</button>
              </div>
            </div>
            : null}
        </div>
      </div>
    </React.Fragment>
  )

}
