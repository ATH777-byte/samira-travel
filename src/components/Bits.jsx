export function Logo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" fill="currentColor" />
      <g fill="none" stroke="#f6f8f5" strokeWidth="3.2" strokeLinejoin="round">
        <rect x="19" y="19" width="26" height="26" />
        <rect x="19" y="19" width="26" height="26" transform="rotate(45 32 32)" />
      </g>
    </svg>
  )
}

export function WaIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.07-.13-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.89-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.17-1.24-6.15-3.48-8.41Z" />
    </svg>
  )
}

export function Loading({ text = 'Memuat data' }) {
  return <p className="state" role="status">{text}...</p>
}

export function ErrorBox({ error, retry }) {
  return (
    <div className="state state-error" role="alert">
      <p>Data belum bisa dimuat. {error?.message}</p>
      {retry && <button className="btn btn-quiet" onClick={retry}>Coba lagi</button>}
    </div>
  )
}

export function Empty({ title, children }) {
  return (
    <div className="state">
      <strong>{title}</strong>
      {children && <p>{children}</p>}
    </div>
  )
}

const TONE = { Medjool: '#5a3318', Sukari: '#a8742c', Safari: '#4a2a14', Safawi: '#1f130c' }
export function DateFruit({ variety, size = 64 }) {
  const c = TONE[variety] || '#6b4423'
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <ellipse cx="32" cy="36" rx="14" ry="22" fill={c} transform="rotate(18 32 36)" />
      <ellipse cx="27" cy="27" rx="3.2" ry="9" fill="#fff" opacity=".18" transform="rotate(18 27 27)" />
      <path d="M38 11c1.5-3 3.5-4.5 6-5" stroke="#0f5b46" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  )
}
