import React from "react";
import SignalStrength from "./SignalStrength";
import LoadingSpinner from "../misc/LoadingSpinner";

function TapBasedSignalStrengthTable(props) {

  const strengths = props.strengths;

  if (strengths === null || strengths === undefined) {
    return <LoadingSpinner />
  }

  if (strengths.length === 0) {
    return (
        <div className="fi-note fi-note-info fi-mb-0">
          No data recorded in requested time frame.
        </div>
    )
  }

  return (
      <table className="fi-table fi-table-sm fi-mb-0 fi-mt-0">
        <thead>
        <tr>
          <th>Tap</th>
          <th>Signal Strength</th>
        </tr>
        </thead>
        <tbody>
        {strengths.map((s, i) => {
          return (
              <tr key={i}>
                <td>{s.tap_name}</td>
                <td><SignalStrength strength={s.signal_strength} /></td>
              </tr>
          )
        })}
        </tbody>
      </table>
  )

}

export default TapBasedSignalStrengthTable;