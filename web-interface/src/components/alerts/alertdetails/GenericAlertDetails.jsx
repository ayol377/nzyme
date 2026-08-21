import React from "react";

function GenericAlertDetails(props) {

  const alert = props.alert;

  return (
      <div className="fi-row fi-mt-3">
        <div className="fi-col-12">
          <div className="fi-card">
            <div className="fi-card-body">
              <h3>Details</h3>

              <pre className="fi-mb-0">
                {JSON.stringify(alert.attributes, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </div>
  )

}

export default GenericAlertDetails;