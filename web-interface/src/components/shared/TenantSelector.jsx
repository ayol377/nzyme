import React from 'react'
import { useEffect } from 'react'
import { Select } from '../../ds-ext'

function TenantSelector (props) {
  const tenants = props.tenants
  const tenant = props.tenant
  const setTenant = props.setTenant

  useEffect(() => {
    if (tenants) {
      if (tenants.tenants.length === 1) {
        // Automatically select tenant if there is only one.
        setTenant(tenants.tenants[0].id)
      }
    }
  }, [tenants])

  if (!tenants) {
    return (
      <Select disabled={true}>
        <option>Select an organization first.</option>
      </Select>
    )
  }

  return (
    <Select value={tenant} onChange={(e) => setTenant(e.target.value)}>
      <option value="">Select a tenant</option>
      {tenants.tenants.map(function (tenant, i) {
        return (
          <option value={tenant.id} key={'tenant-' + i}>
            {tenant.name}
          </option>
        )
      })}
    </Select>
  )
}

export default TenantSelector
