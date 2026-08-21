import React from "react";

function EventTypesTableFilter(props) {

  const categories = props.categories;
  const setCategories = props.setCategories;

  const handleCategorySelect = function(name) {
    const selection = [...categories];
    if (selection.includes(name)) {
      const idx = selection.indexOf(name);
      selection.splice(idx, true);
    } else {
      selection.push(name);
    }

    setCategories(selection);
  }

  return (
      <React.Fragment>
        <div className="fi-form-check-inline">
          <strong>Category Filter:</strong>
        </div>

        <div className="fi-form-check fi-form-switch fi-form-check-inline">
          <input className="fi-checkbox"
                 id="filterAuthentication"
                 type="checkbox"
                 role="switch"
                 checked={categories.includes("AUTHENTICATION")}
                 onChange={() => handleCategorySelect("AUTHENTICATION") } />
          <label className="fi-form-check-label" htmlFor="filterAuthentication">
            Authentication
          </label>
        </div>

        <div className="fi-form-check fi-form-switch fi-form-check-inline">
          <input className="fi-checkbox"
                 id="filterHealthIndicator"
                 type="checkbox"
                 role="switch"
                 checked={categories.includes("HEALTH_INDICATOR")}
                 onChange={() => handleCategorySelect("HEALTH_INDICATOR") } />
          <label className="fi-form-check-label" htmlFor="filterHealthIndicator">
            System Health Indicator
          </label>
        </div>
      </React.Fragment>
  )

}

export default EventTypesTableFilter;