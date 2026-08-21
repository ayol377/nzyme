import React from "react";
import useSelectedTenant from "../../system/tenantselector/useSelectedTenant";
import {ASSETS_MENU_ITEMS} from "./AssetsMenuItems";
import CardTitleWithControls from "../../shared/CardTitleWithControls";
import SectionMenuBar from "../../shared/SectionMenuBar";
import ApiRoutes from "../../../util/ApiRoutes";
import AssetsConfiguration from "./AssetsConfiguration";
import usePageTitle from "../../../util/UsePageTitle";

export default function EthernetAssetsSettingsPage() {

  usePageTitle("Ethernet Assets Settings");

  const [organizationId, tenantId] = useSelectedTenant();

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-12">
          <SectionMenuBar items={ASSETS_MENU_ITEMS}
                          activeRoute={ApiRoutes.ETHERNET.ASSETS.SETTINGS} />
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12 fi-col-6">
          <div className="fi-card">
            <div className="fi-card-body">
              <CardTitleWithControls title="Asset Management Settings" />

              <AssetsConfiguration organizationId={organizationId} tenantId={tenantId} />
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )

}