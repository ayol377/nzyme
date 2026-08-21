import React from "react";
import numeral from "numeral";
import {toast} from "react-toastify";
import Dot11Service from "../../../services/Dot11Service";

const dot11Service = new Dot11Service();

function MonitoredChannelsTable(props) {

  const ssid = props.ssid;
  const bumpRevision = props.bumpRevision;
  const alertingEnabled = props.alertingEnabled;

  const onDelete = function (e, uuid) {
    e.preventDefault();

    if (!confirm("Really delete channel monitoring configuration?")) {
      return;
    }

    dot11Service.deleteMonitoredChannel(ssid.uuid, uuid, function () {
      bumpRevision();
      toast.success("Channel monitoring configuration deleted.");
    })
  }

  if (ssid.channels.length === 0) {
    return (
        <div className="fi-note fi-note-info">
          No monitored channels configured yet.
        </div>
    )
  }

  return (
      <React.Fragment>
        {alertingEnabled ? null : <div className="fi-note fi-note-warn">Alerting for unexpected channels is disabled.</div>}

        <table className="fi-table fi-table-sm">
          <thead>
          <tr>
            <th>Frequency</th>
            <th>Channel</th>
            <th>&nbsp;</th>
          </tr>
          </thead>
          <tbody>
          {ssid.channels.map(function(channel, i) {
            return (
                <tr key={"channel-" + i}>
                  <td>{numeral(channel.frequency).format("0,0")} MHz</td>
                  <td>{channel.channel}</td>
                  <td><a href="#" onClick={(e) => onDelete(e, channel.uuid)}>Delete</a></td>
                </tr>
            )
          })}
          </tbody>
        </table>
      </React.Fragment>
  )

}

export default MonitoredChannelsTable;