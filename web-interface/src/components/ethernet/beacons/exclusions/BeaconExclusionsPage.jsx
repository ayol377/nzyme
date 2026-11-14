import React, {useContext, useEffect, useState} from "react";
import {Link} from "react-router-dom";
import SectionMenuBar from "../../../shared/SectionMenuBar";
import ApiRoutes from "../../../../util/ApiRoutes";
import usePageTitle from "../../../../util/UsePageTitle";
import useSelectedTenant from "../../../system/tenantselector/useSelectedTenant";
import CardTitleWithControls from "../../../shared/CardTitleWithControls";
import Filters from "../../../shared/filtering/Filters";
import useUrlFilters from "../../../shared/filtering/useUrlFilters";
import BeaconsService from "../../../../services/ethernet/BeaconsService";
import {BEACONS_MENU_ITEMS} from "../BeaconsMenuItems";
import {BEACON_EXCLUSIONS_FILTER_FIELDS} from "./BeaconExclusionsFilterFields";
import {UserContext} from "../../../../App";
import {userHasPermission} from "../../../../util/Tools";
import BeaconExclusionsTable from "./BeaconExclusionsTable";

const beaconsService = new BeaconsService();


export default function BeaconExclusionsPage() {

  usePageTitle("Ethernet Beacon Exclusions");

  const [organizationId, tenantId] = useSelectedTenant();
  const user = useContext(UserContext);
  const canEdit = userHasPermission(user, "ethernet_monitoring_manage");

  const [filters, setFilters] = useUrlFilters(BEACON_EXCLUSIONS_FILTER_FIELDS);
  const [orderColumn, setOrderColumn] = useState("name");
  const [orderDirection, setOrderDirection] = useState("ASC");

  const [exclusions, setExclusions] = useState(null);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(new Date());

  const perPage = 25;

  const applyFilters = (newFilters) => {
    setPage(1);
    setFilters(newFilters);
  }

  const applyOrderColumn = (column) => {
    setPage(1);
    setOrderColumn(column);
  }

  const applyOrderDirection = (direction) => {
    setPage(1);
    setOrderDirection(direction);
  }

  useEffect(() => {
    setExclusions(null);
    beaconsService.findAllExclusions(
      organizationId, tenantId, filters, orderColumn, orderDirection, perPage, (page-1)*perPage, setExclusions
    );
  }, [organizationId, tenantId, filters, orderColumn, orderDirection, page, revision]);

  return (
    <React.Fragment>
      <div className="fi-row">
        <div className="fi-col-10">
          <SectionMenuBar items={BEACONS_MENU_ITEMS}
                          activeRoute={ApiRoutes.ETHERNET.BEACONS.EXCLUSIONS.INDEX}/>
        </div>

        <div className="fi-col-2">
          <a href="https://go.nzyme.org/ethernet-beacons-exclusions" className="fi-btn fi-btn-ghost fi-float-end">Help</a>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <CardTitleWithControls title="Filters" />

              <Filters filters={filters}
                       setFilters={applyFilters}
                       fields={BEACON_EXCLUSIONS_FILTER_FIELDS}
                       onMonitorsReady={() => {}} />
            </div>
          </div>
        </div>
      </div>

      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <CardTitleWithControls title="Exclusions"
                                     refreshAction={() => setRevision(new Date())} />

              <p className="fi-text-muted">
                Exclusions keep traffic out of beacon detection. Use them for destinations you never want to see as
                beacons, like your own update servers, monitoring systems or an entire network.
              </p>

              {canEdit ?
                <p>
                  <Link to={ApiRoutes.ETHERNET.BEACONS.EXCLUSIONS.CREATE} className="fi-btn fi-btn-sm fi-btn-light">
                    Create Exclusion
                  </Link>
                </p> : null}

              <BeaconExclusionsTable exclusions={exclusions}
                                     page={page}
                                     setPage={setPage}
                                     perPage={perPage}
                                     orderColumn={orderColumn}
                                     setOrderColumn={applyOrderColumn}
                                     orderDirection={orderDirection}
                                     setOrderDirection={applyOrderDirection}
                                     filterFields={BEACON_EXCLUSIONS_FILTER_FIELDS}
                                     setFilters={applyFilters} />
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )

}
