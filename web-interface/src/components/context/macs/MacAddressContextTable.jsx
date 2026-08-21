import React, {useEffect, useState} from "react";
import Paginator from "../../misc/Paginator";
import ContextService from "../../../services/ContextService";
import LoadingSpinner from "../../misc/LoadingSpinner";
import ApiRoutes from "../../../util/ApiRoutes";
import FirstContextIpAddress from "../../shared/context/macs/details/FirstContextIpAddress";
import FirstContextHostname from "../../shared/context/macs/details/FirstContextHostname";
import useSelectedTenant from "../../system/tenantselector/useSelectedTenant";

const contextService = new ContextService();

function MacAddressContextTable() {

  const [organizationId, tenantId] = useSelectedTenant();

  const [context, setContext] = useState(null);

  const [addressFilter, setAddressFilter] = useState("");
  const [addressFilterRevision, setAddressFilterRevision] = useState(0);

  const perPage = 25;
  const [page, setPage] = useState(1);

  useEffect(() => {
    contextService.findAllMacAddressContext(organizationId, tenantId, addressFilter, setContext, perPage, (page - 1) * perPage);
  }, [page, organizationId, tenantId, addressFilterRevision]);

  if (!context) {
    return <LoadingSpinner />
  }

  if (context.total === 0) {
    return (
        <React.Fragment>
          <div className="fi-note fi-note-info fi-mb-0">No context has been created yet.</div>
        </React.Fragment>

    )
  }

  return (
      <React.Fragment>
        <div className="fi-row fi-mb-3">
          <div className="fi-col-12 fi-col-8">
            <div className="fi-inputgroup">
              <input type="text" className="fi-input" id="macAddress"
                     autoComplete="off"
                     value={addressFilter} onChange={(e) => { setAddressFilter(e.target.value.toUpperCase()) }} />
              <div className="">
                <button className="fi-btn fi-btn-ghost"
                        onClick={() => setAddressFilterRevision(prevRev => prevRev + 1)}>
                  Filter MAC Address
                </button>
              </div>
            </div>
          </div>
        </div>

        <table className="fi-table fi-table-sm">
          <thead>
          <tr>
            <th>MAC Address</th>
            <th>Name</th>
            <th>IP Addresses</th>
            <th>Hostnames</th>
            <th>Description</th>
          </tr>
          </thead>
          <tbody>
          {context.mac_addresses.map((m, i) => {
            return (
                <tr key={i}>
                  <td>
                    <a href={ApiRoutes.CONTEXT.MAC_ADDRESSES.SHOW(m.uuid)}>
                      {m.mac_address}
                    </a>{' '}

                    {m.mac_address_is_randomized ?
                        <i className="fa-solid fa-triangle-exclamation fi-text-danger fi-cursor-help"
                           title="This is a randomized MAC address."/>
                        : null}
                  </td>
                  <td>{m.name}</td>
                  <td><FirstContextIpAddress addresses={m.transparent_ip_addresses} /></td>
                  <td><FirstContextHostname hostnames={m.transparent_hostnames} /></td>
                  <td>{m.description}</td>
                </tr>
            )
          })}
          </tbody>
        </table>

        <Paginator itemCount={context.total} perPage={perPage} setPage={setPage} page={page} />
      </React.Fragment>
  )

}

export default MacAddressContextTable;