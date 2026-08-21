import React, { useContext, useState } from 'react'
import GlobalTenantSelectorForm from './GlobalTenantSelectorForm'

import Store from '../../../util/Store'
import { AppContext, TapContext } from '../../../App'
import { Modal, Button } from '../../../ds-ext'

export default function GlobalTenantSelectorDialog ({ show, onClose }) {
  const app = useContext(AppContext)
  const tapContext = useContext(TapContext)

  const [selectedOrganization, setSelectedOrganization] = useState(null)
  const [selectedTenant, setSelectedTenant] = useState(false)

  const onSelectionMade = (organization, tenant) => {
    setSelectedOrganization(organization)
    setSelectedTenant(tenant)
  }

  const save = () => {
    Store.set('selected_organization', selectedOrganization)
    Store.set('selected_tenant', selectedTenant)

    // Reset taps as well.
    Store.delete('selected_taps')
    tapContext.set([])

    onClose()
    app.setRevision(new Date())
  }

  // IMPORTANT: The forced selector that shows when no org/tenant selection has been made has its own callbacks.

  return (
    <Modal open={show}
           onClose={onClose}
           title="Tenant selector"
           footer={
             <React.Fragment>
               <Button variant="ghost" onClick={onClose}>Close</Button>
               <Button variant="light" disabled={!(selectedOrganization && selectedTenant)} onClick={save}>
                 Select tenant
               </Button>
             </React.Fragment>
           }>
      <p style={{ color: 'var(--fi-text-dim)', marginTop: 0 }}>
        Select the tenant you want to use the web interface as. This does not affect your user&apos;s privileges
        but is required to access tenant-specific dialogs and pages.
      </p>

      <GlobalTenantSelectorForm onSelectionMade={onSelectionMade} />
    </Modal>
  )
}
