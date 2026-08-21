import React from 'react'

/** Collapses the sidebar to an icon rail. The preference is remembered, so
 *  someone who works in the rail stays in it across pages and sessions. */
export default function SidebarCollapseButton ({ collapsed, setCollapsed }) {
  return (
    <button type="button"
            className="fi-side-collapse"
            aria-pressed={collapsed}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed(!collapsed)}>
      <span className="fi-nav-icon">
        <i className={collapsed ? 'fa-solid fa-angles-right' : 'fa-solid fa-angles-left'} />
      </span>
      <span className="fi-nav-label">Collapse</span>
    </button>
  )
}
