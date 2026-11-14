import {Link} from "react-router-dom";
import React from "react";
import Subsystem from "../../../../misc/Subsystem";
import ApiRoutes from "../../../../../util/ApiRoutes";

function DetectionSubscriptionsOfActionTable(props) {

  const subscriptions = props.subscriptions;

  if (!subscriptions || subscriptions.length === 0) {
    return <div className="fi-note fi-note-info fi-mt-0 fi-mb-0">Action is not subscribed to any detection events.</div>
  }

  return (
      <table className="fi-table fi-table-sm">
        <thead>
        <tr>
          <th>Detection Event Name</th>
          <th>Title</th>
          <th>Subsystem</th>
        </tr>
        </thead>
        <tbody>
        {subscriptions.map((type, i) => {
          return (
              <tr key={"eventtype-" + i}>
                <td>
                  { type.event === "WILDCARD" ? type.event :
                    <Link to={ApiRoutes.ALERTS.SUBSCRIPTIONS.DETAILS(type.event)}>{type.event}</Link>
                  }
                </td>
                <td>{type.title}</td>
                <td><Subsystem subsystem={type.subsystem} /></td>
              </tr>
          )
        })}
        </tbody>
      </table>
  )

}

export default DetectionSubscriptionsOfActionTable;