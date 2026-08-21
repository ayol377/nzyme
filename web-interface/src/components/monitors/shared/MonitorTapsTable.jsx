import React from "react";

export default function MonitorTapsTable({allTaps, selectedTaps}) {

  const filteredTaps = () => {
    return allTaps.filter(tap => selectedTaps.includes(tap.uuid));
  }

  if (selectedTaps === null || (selectedTaps.length === 1 && selectedTaps[0] === "*")) {
    return <div className="fi-note fi-note-info fi-mb-0">This monitor will always use data from all your taps.</div>
  }

  if (filteredTaps().length === 0) {
    return <div className="fi-note fi-note-danger fi-mb-0">All taps selected for this monitor have been deleted
      since the monitor was created. Please select new taps.</div>
  }

  return (
    <table className="fi-table fi-table-sm fi-mt-0">
      <thead>
      <tr>
        <th>Name</th>
        <th>Online</th>
      </tr>
      </thead>
      <tbody>
      {filteredTaps().map((tap, i) => {
        return (
          <tr key={i}>
            <td>{tap.name}</td>
            <td>{tap.is_online ?
              <span className="fi-text-ok">Online</span>
              : <span className="fi-text-warn">Offline</span>}
            </td>
          </tr>
        )
      })}
      </tbody>
    </table>
  )

}