import React, {useId, useState} from "react";
import {useLocation} from "react-router-dom";
import Filters from "./Filters";
import AppliedFilterList from "./AppliedFilterList";
import {queryParametersToFilters} from "./FilterQueryParameters";

const MODE = {
  REPLACE: "replace",
  ADD: "add"
};

export default function FilterValueIcon(props) {

  const field = props.field;
  const value = props.value;
  const operator = props.operator;

  const fields = props.fields;
  const setFilters = props.setFilters;

  const location = useLocation();
  const inputId = useId();

  const [show, setShow] = useState(false);
  const [mode, setMode] = useState(MODE.REPLACE);

  const toggleModal = (e) => {
    e.preventDefault();

    if (!show) {
      setMode(MODE.REPLACE);
    }

    setShow(!show);
  }

  const applyFilters = (newFilters) => {
    setFilters(newFilters);
    setShow(false);
  }

  if (!setFilters || value === null || value === undefined) {
    return null;
  }

  const currentFilters = () => {
    const params = new URLSearchParams(location.search);

    // Absent while a monitor is applied, so the dialog then offers replacing only.
    if (!params.has("filters")) {
      return null;
    }

    const parsed = queryParametersToFilters(params.get("filters"), fields);

    return parsed && Object.keys(parsed).length > 0 ? parsed : null;
  }

  const modeSelector = (existing) => {
    if (!existing) {
      return null;
    }

    return (
        <div className="filter-value-mode fi-mt-3">
          <div className="fi-form-check">
            <input className="fi-checkbox" type="radio" id={inputId + "-replace"}
                   checked={mode === MODE.REPLACE} onChange={() => setMode(MODE.REPLACE)} />
            <label className="fi-form-check-label" htmlFor={inputId + "-replace"}>
              Replace the current filters
            </label>
          </div>
          <div className="fi-form-check">
            <input className="fi-checkbox" type="radio" id={inputId + "-add"}
                   checked={mode === MODE.ADD} onChange={() => setMode(MODE.ADD)} />
            <label className="fi-form-check-label" htmlFor={inputId + "-add"}>
              Add to the current filters
            </label>
          </div>

          <AppliedFilterList filters={existing} hideHeadline={true} />
        </div>
    )
  }

  const modal = () => {
    if (!show) {
      return null;
    }

    const existing = currentFilters();

    return (
        <React.Fragment>
          <div className="fi-dialog-backdrop fade show"></div>
          <div className="fi-dialog filters-modal fade show" style={{display: "block"}}>
            <div className="fi-dialog-panel fi-dialog-centered fi-dialog-scrollable">
              <div className="fi-dialog-content">
                <div className="fi-dialog-header">
                  <h1 className="fi-dialog-title fi-text-lg">Add Filter</h1>
                  <button type="button" className="fi-btn-close" onClick={toggleModal}></button>
                </div>
                <div className="fi-dialog-body">
                  <Filters fields={fields}
                           filters={mode === MODE.ADD && existing ? existing : {}}
                           setFilters={applyFilters}
                           hideAppliedFilters={true}
                           onMonitorsReady={() => {}}
                           preSelectedField={field}
                           preSelectedValue={value}
                           preSelectedOperator={operator} />

                  {modeSelector(existing)}
                </div>
              </div>
            </div>
          </div>
        </React.Fragment>
    )
  }

  return (
      <React.Fragment>
        <i className="fa-brands fa-searchengin filter-value fi-hide-narrow" title="Filter Value" onClick={toggleModal}></i>

        {modal()}
      </React.Fragment>
  )

}
