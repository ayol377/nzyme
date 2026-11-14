import React from 'react'
import ApiRoutes from '../../util/ApiRoutes'
import {Link} from "react-router-dom";

function UserProfileBlock (props) {
  const user = props.user

  const initials = (user.name || '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

  return (
    <div className="fi-side-user">
      <span className="fi-avatar" aria-hidden="true">{initials}</span>
      <div style={{ minWidth: 0 }}>
        <div className="fi-side-user-name" title={user.name}>{user.name}</div>
        <Link to={ApiRoutes.USERPROFILE.PROFILE} className="fi-side-user-link">Settings</Link>
      </div>
    </div>
  )
}

export default UserProfileBlock
