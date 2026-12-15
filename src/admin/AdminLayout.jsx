import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useSettings } from '../lib/hooks.jsx'
import { Logo } from '../components/Bits.jsx'

const TABS = [
  { to: '/admin', label: 'Ringkasan', end: true },
  { to: '/admin/paket', label: 'Paket umrah' },
  { to: '/admin/kurma', label: 'Kurma' },
  { to: '/admin/pemesanan', label: 'Pemesanan' },
  { to: '/admin/pengaturan', label: 'Pengaturan' }
]

function Login({ onDone }) {
  const [email, setEmail] = useState(api.mode === 'demo' ? 'admin@demo.id' : '')
  const [password, setPassword] = useState(api.mode === 'demo' ? 'demo1234' : '')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    setBusy(true); setErr('')
    try { onDone(await api.auth.signIn(email.trim(), password)) } catch (x) { setErr(x.message) }
    setBusy(false)
  }
  return (
    <div className="login">
      <form onSubmit={submit} className="login-card">
        <span className="brand-mark"><Logo size={40} /></span>
        <h1>Masuk panel admin</h1>
        {api.mode === 'demo' && <p className="notice">Mode demo: data hanya tersimpan di browser ini. Email dan kata sandi sudah terisi.</p>}
        <label className="field"><span>Email</span><input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="username" required /></label>
        <label className="field"><span>Kata sandi</span><input type="password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" required /></label>
        {err && <p className="form-err" role="alert">{err}</p>}
        <button className="btn btn-green btn-block" disabled={busy}>{busy ? 'Memeriksa...' : 'Masuk'}</button>
        <Link className="link" to="/">Kembali ke situs</Link>
      </form>
    </div>
  )
}

export default function AdminLayout() {
  const { settings } = useSettings()
  const [user, setUser] = useState(undefined)
  useEffect(() => { api.auth.getUser().then(setUser).catch(() => setUser(null)) }, [])

  if (user === undefined) return <p className="state">Memuat...</p>
  if (!user) return <Login onDone={setUser} />

  return (
    <div className="admin">
      <header className="admin-head">
        <div className="wrap admin-row">
          <Link to="/admin" className="brand"><span className="brand-mark"><Logo size={30} /></span><span className="brand-name">{settings.brand_name}<small> Panel operasional</small></span></Link>
          <nav className="admin-nav" aria-label="Panel admin">
            {TABS.map(t => <NavLink key={t.to} to={t.to} end={t.end}>{t.label}</NavLink>)}
          </nav>
          <div className="admin-user">
            <Link to="/" className="link">Lihat situs</Link>
            <button className="btn btn-quiet btn-sm" onClick={async () => { await api.auth.signOut(); setUser(null) }}>Keluar</button>
          </div>
        </div>
      </header>
      {api.mode === 'demo' && <p className="demo-bar">Mode demo. Data tersimpan di browser ini saja. Isi file .env dengan kunci Supabase untuk memakai database sungguhan.</p>}
      <div className="wrap admin-body"><Outlet context={{ user }} /></div>
    </div>
  )
}
