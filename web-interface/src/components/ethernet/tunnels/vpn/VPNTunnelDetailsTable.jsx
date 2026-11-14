import React from "react";

export default function VPNTunnelDetailsTable({details}) {

  if (!details || Object.keys(details).length === 0) {
    return <p className="fi-text-muted fi-mb-0">No handshake or transport details recorded.</p>
  }

  return (
    <table className="fi-table fi-table-sm fi-mb-0">
      <thead>
      <tr>
        <th>Detail</th>
        <th>Value</th>
      </tr>
      </thead>
      <tbody>
      {Object.keys(details).sort().map((key) => (
        <tr key={key}>
          <td>{key}</td>
          <td>{details[key]}</td>
        </tr>
      ))}
      </tbody>
    </table>
  )

}
