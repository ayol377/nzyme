import React from 'react'
import TapSelector from '../misc/TapSelector'
import GlobalTenantSelectorButton from '../system/tenantselector/GlobalTenantSelectorButton'
import WithMinimumRole from '../misc/WithMinimumRole'
import NarrowModeButton from './NarrowModeButton'
import { Button, Input } from '../../ds-ext'

function NavigationBar ({ onLogout, narrowModeEnabled, setNarrowModeEnabled }) {
  return (
    <div className="fi-topbar">
      <div className="fi-topbar-group">
        {/* <form method="GET" action={ApiRoutes.SEARCH.RESULTS}> */}
        <form method="GET" action="#" onSubmit={(e) => e.preventDefault()}>
          <Input className="fi-topbar-search" type="search" placeholder="Search" aria-label="Search" />
        </form>

        <TapSelector />
      </div>

      <div className="fi-topbar-group">
        <NarrowModeButton narrowModeEnabled={narrowModeEnabled} setNarrowModeEnabled={setNarrowModeEnabled} />

        <WithMinimumRole role="ORGADMIN">
          <GlobalTenantSelectorButton />
        </WithMinimumRole>

        <a href="https://go.nzyme.org/help" className="fi-btn" data-variant="ghost"
           title="Help" target="_blank" rel="noreferrer">
          Help
        </a>

        <Button variant="ghost" title="Sign out" onClick={onLogout}
                icon={<i className="fa-solid fa-arrow-right-from-bracket" />}>
          Sign out
        </Button>
      </div>
    </div>
  )
}

export default NavigationBar
