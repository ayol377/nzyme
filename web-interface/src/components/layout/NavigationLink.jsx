import React from 'react'

/** A single sidebar destination. Active state is derived from the current
 *  path the same way it always was — `pathMatch` lets a link claim a whole
 *  subtree (e.g. NAT owns everything under /ethernet/nat/). */
function NavigationLink (props) {
  const href = props.href
  const icon = props.icon
  const title = props.title
  const pathMatch = props.pathMatch ? props.pathMatch : href

  const show = props.show === undefined ? true : props.show

  if (!show) {
    return null
  }

  let active = (window.location.pathname === '/' && href === '/') ||
    (href !== '/' && window.location.pathname.startsWith(pathMatch))

  // Org events are nested under organization for super admin access. Don't
  // mark both Events and Organization as active.
  if (title === 'Organization' && window.location.pathname.includes('/events')) {
    active = false
  }

  return (
    <li>
      <a href={href} className="fi-nav-link" data-active={active ? 'true' : undefined} title={title}>
        <span className="fi-nav-icon">{icon}</span>
        <span className="fi-nav-label">{title}</span>
      </a>
    </li>
  )
}

export default NavigationLink
