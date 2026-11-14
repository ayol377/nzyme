import React from "react";
import {Link} from "react-router-dom";
import {Dropdown, MenuItem} from "../../../ds-ext";

export default function VizMenu({label, items, note = null, block = false}) {

  return (
      <Dropdown align="end" className={block ? "fi-w-full" : undefined} trigger={({open, toggle}) => (
          <button type="button" className={"fi-btn fi-btn-sm fi-btn-ghost" + (block ? " fi-w-full" : "")}
                  aria-expanded={open} onClick={toggle}>
            {label}
          </button>
      )}>
        {({close}) => (
          <React.Fragment>
            {items.map((item) => (
                item.to
                    ? <div key={item.label} className="fi-flex fi-items-center">
                        <Link to={item.to} className="fi-menu-item" role="menuitem" onClick={close}>{item.label}</Link>
                        <Link to={item.to} target="_blank" rel="noreferrer" className="fi-text-muted"
                              style={{padding: "0 var(--fi-space-3)"}}
                              title="Open in new tab" aria-label={item.label + " in new tab"}>
                          <i className="fa-solid fa-arrow-up-right-from-square" />
                        </Link>
                      </div>
                    : <MenuItem key={item.label} onClick={(e) => { item.onClick(e); close(); }}>{item.label}</MenuItem>
            ))}
            {note ? <div className="fi-menu-label">{note}</div> : null}
          </React.Fragment>
        )}
      </Dropdown>
  )

}
