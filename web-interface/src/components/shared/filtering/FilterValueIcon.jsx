import React, {useState} from "react";
import Filters from "./Filters";

export default function FilterValueIcon(props) {

  const field = props.field;
  const value = props.value;

  const fields = props.fields;
  const setFilters = props.setFilters;

  const [show, setShow] = useState(false);

  const toggleModal = (e) => {
    e.preventDefault();

    setShow(!show);
  }

  if (!setFilters || value === null || value === undefined) {
    return null;
  }

  const modal = () => {
    if (!show) {
      return null;
    }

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
                           setFilters={setFilters}
                           hideAppliedFilters={true}
                           onMonitorsReady={() => {}}
                           preSelectedField={field}
                           preSelectedValue={value} />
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