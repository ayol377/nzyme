import React from "react";
import MessageBusMessagesTable from "./MessageBusMessagesTable";

function MessageBusMessages() {

  return (
      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <h3>Message Bus</h3>

              <MessageBusMessagesTable />
            </div>
          </div>
        </div>
      </div>
  )

}

export default MessageBusMessages