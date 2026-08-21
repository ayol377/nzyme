import React from 'react'

/** Label + control + help/error wrapper. */
export function Field ({ label, required, help, error, htmlFor, children }) {
  return (
    <div className="fi-field">
      {label && (
        <label className="fi-label" data-required={required ? 'true' : undefined} htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {error ? <div className="fi-error">{error}</div> : help ? <div className="fi-help">{help}</div> : null}
    </div>
  )
}

export function Input ({ invalid, mono, className, ...rest }) {
  return (
    <input
      className={`fi-input${className ? ` ${className}` : ''}`}
      data-invalid={invalid ? 'true' : undefined}
      data-mono={mono ? 'true' : undefined}
      {...rest} />
  )
}

export function Textarea ({ invalid, className, ...rest }) {
  return (
    <textarea
      className={`fi-textarea${className ? ` ${className}` : ''}`}
      data-invalid={invalid ? 'true' : undefined}
      {...rest} />
  )
}

export function Select ({ invalid, children, className, ...rest }) {
  return (
    <select
      className={`fi-select${className ? ` ${className}` : ''}`}
      data-invalid={invalid ? 'true' : undefined}
      {...rest}>
      {children}
    </select>
  )
}

export function Checkbox ({ label, ...rest }) {
  return (
    <label className="fi-check">
      <input type="checkbox" {...rest} />
      {label && <span>{label}</span>}
    </label>
  )
}

export function Radio ({ label, ...rest }) {
  return (
    <label className="fi-check">
      <input type="radio" {...rest} />
      {label && <span>{label}</span>}
    </label>
  )
}

export function Switch ({ label, ...rest }) {
  return (
    <label className="fi-switch">
      <input type="checkbox" role="switch" {...rest} />
      {label && <span>{label}</span>}
    </label>
  )
}

/** Segmented row: text affixes joined to an input without seams. */
export function InputGroup ({ children, className }) {
  return <div className={`fi-inputgroup${className ? ` ${className}` : ''}`}>{children}</div>
}

export function InputGroupText ({ children }) {
  return <span className="fi-inputgroup-text">{children}</span>
}
