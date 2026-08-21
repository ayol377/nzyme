import React, { useContext, useState } from 'react'
import { UserContext } from '../../../App'
import GlobalTenantSelectorDialog from './GlobalTenantSelectorDialog'
import { Button } from '../../../ds-ext'

export default function GlobalTenantSelectorButton () {
  const user = useContext(UserContext)

  const [visible, setVisible] = useState(false)

  if (!user.is_superadmin && !user.is_orgadmin) {
    // Tenant users don't have a tenant to select, and we'll hide the button entirely.
    return null
  }

  return (
    <React.Fragment>
      <Button variant="ghost"
              title="Select tenant"
              onClick={() => setVisible(true)}
              icon={<i className="fa-solid fa-building-user" />} />

      <GlobalTenantSelectorDialog show={visible} onClose={() => setVisible(false)} />
    </React.Fragment>
  )
}
