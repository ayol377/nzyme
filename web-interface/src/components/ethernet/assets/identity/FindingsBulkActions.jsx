import React from "react";
import numeral from "numeral";
import {Dropdown, MenuItem} from "../../../../ds-ext";

/*
 * Dropdown over a findings table. Each action has a label, a handler for the selected rows and optionally a
 * handler for every record that matches the current filters and time range, not only the rows of one page.
 */
export default function FindingsBulkActions({selectedCount, matchingCount, actions, noun}) {

  const matching = actions.filter((a) => a.onMatching);

  return (
    <Dropdown trigger={({open, toggle}) => (
        <button className="fi-btn fi-btn-sm fi-btn-ghost" type="button" aria-expanded={open} onClick={toggle}>
          Actions
        </button>
    )}>
      {({close}) => (
        <React.Fragment>
          <div className="fi-menu-label">
            {selectedCount === 0 ? "No rows selected" : numeral(selectedCount).format("0,0") + " selected " + (selectedCount === 1 ? noun : noun + "s")}
          </div>
          {actions.map((a) => (
            <MenuItem key={a.label} disabled={selectedCount === 0} onClick={(e) => { a.onSelected(e); close(); }}>
              {a.label} selected
            </MenuItem>
          ))}

          {matching.length > 0 ?
            <React.Fragment>
              <div className="fi-menu-sep" />
              <div className="fi-menu-label">
                All {numeral(matchingCount ? matchingCount : 0).format("0,0")} {noun}s matching the filters and time range,
                on every page
              </div>
              {matching.map((a) => (
                <MenuItem key={"matching-" + a.label} disabled={!matchingCount}
                          onClick={(e) => { a.onMatching(e); close(); }}>
                  {a.label} all matching
                </MenuItem>
              ))}
            </React.Fragment> : null}
        </React.Fragment>
      )}
    </Dropdown>
  )

}
