/* global window, document, HTMLElement */
import React, { useCallback, useContext, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

/**
 * Lets anything rendered inside a Modal close it without being handed a
 * callback. The old markup expressed this as data-bs-dismiss="modal" on
 * buttons that were shared across several dialogs; this is the equivalent.
 */
export const DialogContext = React.createContext(null)

export function useDialog () {
  return useContext(DialogContext)
}

/** Glass dialog. Replaces Bootstrap's data-bs-toggle="modal" with a
 *  controlled component: Escape and scrim clicks close it, page scroll
 *  is locked while it is open, and focus moves into the dialog.
 */
export function Modal ({ open, onClose, title, size, footer, children }) {
  const dialogRef = useRef(null)

  // Callers usually pass a fresh onClose on every render. Reading it through a ref keeps the effect below tied to
  // opening and closing only; otherwise each keystroke in a field re-ran it and moved focus back to the dialog.
  const onCloseRef = useRef(onClose)
  useEffect(() => { onCloseRef.current = onClose })

  useEffect(() => {
    if (!open) return undefined

    const onKey = (e) => { if (e.key === 'Escape') onCloseRef.current?.() }
    document.addEventListener('keydown', onKey)

    const previousOverflow = document.body.style.overflow
    const previouslyFocused = document.activeElement
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus()
    }
  }, [open])

  if (!open) return null

  return createPortal(
    <DialogContext.Provider value={{ close: onClose }}>
    <div className="fi-modal-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div
        className="fi-modal"
        data-size={size}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        tabIndex={-1}
        ref={dialogRef}>
        {(title || onClose) && (
          <header className="fi-modal-head">
            {title && <h3 className="fi-title" style={{ margin: 0 }}>{title}</h3>}
            <button type="button" className="fi-modal-close" onClick={onClose} aria-label="Close">×</button>
          </header>
        )}
        {children}
        {footer && <footer className="fi-modal-foot">{footer}</footer>}
      </div>
    </div>
    </DialogContext.Provider>,
    document.body
  )
}

/** Click-outside menu. `trigger` is rendered as-is and receives the
 *  toggle via render prop so callers keep their own button styling.
 *
 *  The menu renders in a portal on <body>, placed under the trigger with
 *  fixed positioning, so a scrolling or clipping ancestor (a section menu
 *  bar, a wide table's scroll wrapper, a card) cannot cut it off. It follows
 *  the trigger on scroll and resize. */
export function Dropdown ({ trigger, align = 'start', children, className }) {
  const [open, setOpen] = React.useState(false)
  const [place, setPlace] = React.useState(null)
  const rootRef = useRef(null)
  const menuRef = useRef(null)

  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return undefined

    const inside = (target) => rootRef.current?.contains(target) || menuRef.current?.contains(target)
    const onDocument = (e) => { if (!inside(e.target)) close() }
    const onKey = (e) => { if (e.key === 'Escape') close() }

    document.addEventListener('mousedown', onDocument)
    document.addEventListener('keydown', onKey)

    return () => {
      document.removeEventListener('mousedown', onDocument)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, close])

  useLayoutEffect(() => {
    if (!open) return undefined

    const position = () => {
      const r = rootRef.current?.getBoundingClientRect()
      if (!r) return
      const top = r.bottom + 6
      setPlace({
        top,
        left: align === 'end' ? undefined : r.left,
        right: align === 'end' ? window.innerWidth - r.right : undefined,
        maxHeight: Math.max(160, Math.min(window.innerHeight * 0.6, window.innerHeight - top - 12))
      })
    }

    position()
    window.addEventListener('scroll', position, true)
    window.addEventListener('resize', position)

    return () => {
      window.removeEventListener('scroll', position, true)
      window.removeEventListener('resize', position)
    }
  }, [open, align])

  return (
    <div className={`fi-dropdown${className ? ` ${className}` : ''}`} ref={rootRef}>
      {trigger({ open, toggle: () => setOpen((o) => !o), close })}
      {open && place && createPortal(
        <div className="fi-menu" data-align={align} role="menu" ref={menuRef}
             style={{ position: 'fixed', ...place }}>
          {typeof children === 'function' ? children({ close }) : children}
        </div>,
        document.body
      )}
    </div>
  )
}

export function MenuItem ({ active, danger, children, ...rest }) {
  return (
    <button
      type="button"
      role="menuitem"
      className="fi-menu-item"
      data-active={active ? 'true' : undefined}
      data-danger={danger ? 'true' : undefined}
      {...rest}>
      {children}
    </button>
  )
}

export function MenuSeparator () {
  return <div className="fi-menu-sep" role="separator" />
}

export function MenuLabel ({ children }) {
  return <div className="fi-menu-label">{children}</div>
}

/** Section navigation. Distinct from the DS PillTabs, which is a range
 *  control — this is the underlined tab row for switching page sections.
 *  `items` is [{key, label}]. */
export function NavTabs ({ items, active, onChange, className }) {
  return (
    <div className={`fi-navtabs${className ? ` ${className}` : ''}`} role="tablist">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="tab"
          className="fi-navtab"
          aria-selected={item.key === active}
          onClick={() => onChange(item.key)}>
          {item.label}
        </button>
      ))}
    </div>
  )
}
