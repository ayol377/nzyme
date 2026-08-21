import React, {useEffect, useState} from "react";
import useSelectedTenant from "../../../system/tenantselector/useSelectedTenant";
import MonitorsService from "../../../../services/MonitorsService";
import MonitorsTable from "../../../monitors/shared/MonitorsTable";

const monitorsService = new MonitorsService();

export default function ApplyExistingMonitorDialog({monitorType, onApply, onClose}) {

  const [organizationId, tenantId] = useSelectedTenant();

  const [monitors, setMonitors] = useState(null);

  const [page, setPage] = useState(1);
  const perPage = 15;

  useEffect(() => {
    monitorsService.findAllOfType(
      monitorType, organizationId, tenantId, perPage, (page-1)*perPage, setMonitors
    )
  }, [page, perPage])

  return (
    <React.Fragment>
      <div className="fi-dialog-backdrop fade show"></div>
      <div className="fi-dialog fade show" style={{display: "block"}}>
        <div className="fi-dialog-panel fi-dialog-panel-lg fi-dialog-centered fi-dialog-scrollable">
          <div className="fi-dialog-content">
            <div className="fi-dialog-header">
              <h1 className="fi-dialog-title fi-text-lg">Apply Existing Monitor</h1>
              <button type="button" className="fi-btn-close" onClick={onClose}></button>
            </div>
            <div className="fi-dialog-body">
              <MonitorsTable monitors={monitors}
                             page={page}
                             setPage={setPage}
                             perPage={perPage}
                             onApplyMonitor={onApply} />

              <div className="fi-note fi-note-info fi-mt-4 fi-mb-0">
                Applying the monitor will select all monitor taps as your tap selection.
              </div>
            </div>
            <div className="fi-dialog-footer">
              <button type="button" className="fi-btn fi-btn-ghost" onClick={onClose}>Close</button>
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  )

}