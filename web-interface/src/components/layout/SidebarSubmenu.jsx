import React, { useEffect, useState } from 'react'
import {useLocation} from "react-router-dom";

/** Collapsible sidebar section. Previously Bootstrap's collapse plugin;
 *  now plain React state, seeded open when the current path is inside the
 *  section so deep links land with their section already expanded. */
function SidebarSubmenu (props) {
  const { show, subhref, icon, title, children } = props

  const location = useLocation()
  const insideSection = (location.pathname === '/' && subhref === '/') ||
    (subhref !== '/' && location.pathname.startsWith(subhref))

  const [open, setOpen] = useState(insideSection)

  // Client-side navigation into the section opens it, as a full page load would.
  useEffect(() => { if (insideSection) setOpen(true) }, [insideSection])

  if (!show) {
    return null
  }

  const id = 'submenu-' + subhref.replace(/[^a-zA-Z ]/g, '')

  return (
    <li className="fi-nav-group" data-open={open ? 'true' : undefined}>
      <button
        type="button"
        className="fi-nav-link fi-nav-group-head"
        data-active={insideSection ? 'true' : undefined}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        title={title}>
        <span className="fi-nav-icon">{icon}</span>
        <span className="fi-nav-label">{title}</span>
        <span className="fi-nav-group-caret" aria-hidden="true">▾</span>
      </button>

      {open && <ul className="fi-nav-sub" id={id}>{children}</ul>}
    </li>
  )
}

export default SidebarSubmenu
