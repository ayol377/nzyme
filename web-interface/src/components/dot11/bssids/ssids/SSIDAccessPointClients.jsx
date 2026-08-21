import React, {useState} from "react";
import {Modal} from "../../../../ds-ext";
import ApiRoutes from "../../../../util/ApiRoutes";
import Dot11MacAddress from "../../../shared/context/macs/Dot11MacAddress";

function SSIDAccessPointClients(props) {

  const [showAll, setShowAll] = useState(false);

  const clients = props.clients.filter(c => c);

  if (!clients || clients.length === 0) {
    return (
        <div className="fi-note fi-note-info fi-mb-0">
          No clients have been recorded.
        </div>
    )
  }

  return (
      <React.Fragment>
        <p className="fi-mb-1">Total Clients: {clients.length}</p>

        <table className="fi-table fi-table-sm fi-mb-0">
          <thead>
          <tr>
            <th>Client Address</th>
            <th>OUI / Vendor</th>
          </tr>
          </thead>
          <tbody>
          {clients.slice(0,5).map(function (client, i) {
            return (
                <tr key={"client-" + i}>
                  <td>
                    <Dot11MacAddress addressWithContext={client.mac}
                                     href={ApiRoutes.DOT11.CLIENTS.DETAILS(client.mac.address)} />
                  </td>
                  <td>{client.mac.oui ? client.mac.oui : "Unknown"}</td>
                </tr>
                )
          })}
          {clients.length > 5 ? <tr><td colSpan={2} className="fi-text-center"><a href="#" onClick={(e) => { e.preventDefault(); setShowAll(true); }}>Show more clients</a></td></tr> : null }
          </tbody>
        </table>

        <Modal open={showAll} onClose={() => setShowAll(false)} title="Clients of access point">
                <table className="fi-table fi-table-sm fi-mb-0">
                  <thead>
                  <tr>
                    <th>Client Address</th>
                    <th>OUI / Vendor</th>
                  </tr>
                  </thead>
                  <tbody>
                  {clients.map(function (client, i) {
                    return (
                        <tr key={"client-" + i}>
                          <td>
                            <Dot11MacAddress addressWithContext={client.mac}
                                             href={ApiRoutes.DOT11.CLIENTS.DETAILS(client.mac.address)} />
                          </td>
                          <td>{client.mac.oui ? client.mac.oui : "Unknown"}</td>
                        </tr>
                    )
                  })}
                  </tbody>
                </table>
        </Modal>
      </React.Fragment>
  )

}

export default SSIDAccessPointClients;