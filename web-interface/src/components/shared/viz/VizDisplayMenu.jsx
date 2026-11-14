import React from "react";
import {Dropdown} from "../../../ds-ext";

export default function VizDisplayMenu({options}) {

  if (!options || options.length === 0) {
    return null;
  }

  return (
      <Dropdown align="end" trigger={({open, toggle}) => (
          <button type="button" className="fi-btn fi-btn-sm fi-btn-ghost" aria-expanded={open} onClick={toggle}>
            Display
          </button>
      )}>
        <div style={{padding: "var(--fi-space-3)"}}>
          {options.map((o, i) => (
              <div key={o.id} className={"fi-flex fi-items-center fi-justify-between" + (i < options.length - 1 ? " fi-mb-2" : "")}>
                <label htmlFor={o.id} className="fi-small fi-text-muted fi-mb-0 fi-nowrap" style={{marginRight: "var(--fi-space-3)"}}>{o.label}</label>
                <select id={o.id} className="fi-select fi-input-sm" style={{width: "250px"}} value={o.value}
                        onChange={(e) => o.onChange(e.target.value)}>
                  {o.options.map(([v, title]) => <option key={v} value={v}>{title}</option>)}
                </select>
              </div>
          ))}
        </div>
      </Dropdown>
  )

}
