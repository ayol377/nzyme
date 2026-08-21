import React from "react";

export default function TimelineFilters({filters, onFilterChange}) {
  return (
    <div className="fi-mt-3">
      <h4>Event Types</h4>
      {filters.map((filter) => {
        const id = `timeline-filter-${filter.value}`;
        return (
          <div className="fi-form-check" key={filter.value}>
            <input
              className="fi-checkbox"
              type="checkbox"
              id={id}
              name={filter.value}
              defaultChecked={filter.include}
              onChange={(e) => onFilterChange(filter.value, e.target.checked)}
            />
            <label className="fi-form-check-label" htmlFor={id}>
              {filter.name}
            </label>
          </div>
        );
      })}
    </div>
  );
}