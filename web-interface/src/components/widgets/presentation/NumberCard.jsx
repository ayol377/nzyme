import React from 'react'

import numeral from 'numeral'
import CardTitleWithControls from "../../shared/CardTitleWithControls";
import SingleValueCardLoading from "./SingleValueCardLoading";

/* Callers still express state the way the old markup did — by passing a
   badge class. In this design system a tile never becomes a solid block of
   colour: the panel stays glass and the numeral carries the state. */
const TONES = {
  'fi-badge-danger': 'danger',
  'fi-badge-warn': 'warn',
  'fi-badge-ok': 'ok'
}

function NumberCard (props) {

  const title = props.title;
  const value = props.value;
  const numberFormat = props.numberFormat;
  const helpLink = props.helpLink;
  const internalLink = props.internalLink;
  const className = props.className;
  const fullHeight = props.fullHeight;

  const timeRange = props.timeRange;
  const setTimeRange = props.setTimeRange;
  const fixedAppliedTimeRange = props.fixedAppliedTimeRange;

  // Accept an explicit tone, or derive one from a legacy badge class.
  const tone = props.tone || TONES[className];

  const format = () => {
    return numeral(value).format(numberFormat)
  }

  if (value === null || value === undefined) {
    return <SingleValueCardLoading title={title}
                                   slim={true}
                                   timeRange={timeRange}
                                   setTimeRange={setTimeRange}
                                   fixedAppliedTimeRange={fixedAppliedTimeRange} />
  }

  return (
      <div className={"fi-card" + (fullHeight ? " card-full-height" : "")} data-tone={tone}>
        <div className="fi-card-body card-number">
          <CardTitleWithControls title={title}
                                 helpLink={helpLink}
                                 internalLink={internalLink}
                                 slim={true}
                                 timeRange={timeRange}
                                 setTimeRange={setTimeRange}
                                 fixedAppliedTimeRange={fixedAppliedTimeRange}/>

          <div className="value">{format()}</div>
        </div>
      </div>
  )
}

export default NumberCard
