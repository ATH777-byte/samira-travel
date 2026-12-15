import { useEffect } from 'react'

export function Drawer({ title, onClose, children }) {
  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="drawer-back" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <header><h2>{title}</h2><button className="modal-x" onClick={onClose} aria-label="Tutup">×</button></header>
        <div className="drawer-body">{children}</div>
      </aside>
    </div>
  )
}

export function Field({ label, hint, children, wide }) {
  return (
    <label className={'field' + (wide ? ' is-wide' : '')}>
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  )
}

export function Toggle({ label, checked, onChange }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span>{label}</span>
    </label>
  )
}

export function useToast() {
  return msg => {
    const el = document.createElement('div')
    el.className = 'toast'
    el.setAttribute('role', 'status')
    el.textContent = msg
    document.body.appendChild(el)
    setTimeout(() => el.remove(), 2600)
  }
}
