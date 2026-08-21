import React from "react";
import CardTitleWithControls from "../../shared/CardTitleWithControls";

export default function SingleValueCardLoading(props) {

  const title = props.title;
  const timeRange = props.timeRange;
  const setTimeRange = props.setTimeRange;
  const fixedAppliedTimeRange = props.fixedAppliedTimeRange;

  return (
      <div className="fi-card">
        <div className="fi-card-body card-number">
          <CardTitleWithControls title={title}
                                 slim={true}
                                 disabled={true}
                                 timeRange={timeRange}
                                 setTimeRange={setTimeRange}
                                 fixedAppliedTimeRange={fixedAppliedTimeRange} />

          <div className="value value-loading fi-text-muted">
            <i className="fa-solid fa-spinner fa-fade"></i>
          </div>
        </div>
      </div>
  )

}