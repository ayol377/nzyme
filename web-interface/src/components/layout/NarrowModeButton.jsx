import React from 'react'
import { Button } from '../../ds-ext'

/** Width preference. Narrow mode caps the content well so dense tables
 *  stay readable on very wide displays. */
export default function NarrowModeButton ({ narrowModeEnabled, setNarrowModeEnabled }) {
  return (
    <Button
      variant={narrowModeEnabled ? 'light' : 'ghost'}
      title={narrowModeEnabled ? 'Disable narrow mode' : 'Enable narrow mode'}
      aria-pressed={narrowModeEnabled}
      onClick={() => setNarrowModeEnabled(!narrowModeEnabled)}
      icon={<i className={narrowModeEnabled ? 'fa-solid fa-maximize' : 'fa-solid fa-minimize'} />} />
  )
}
