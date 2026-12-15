import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useSettings } from '../lib/hooks.jsx'
import { Logo } from '../components/Bits.jsx'

const TABS = [
  { to: '/admin', label: 'Ringkasan', end: true },
  { to: '/admin/paket', label: 'Paket umrah' },
  { to: '/admin/pemesanan', label: 'Pemesanan' },
  { to: '/admin/pengaturan', label: 'Pengaturan' }
]

const GUARD = 'umroh_login_guard'
const readGuard = () => { try { return JSON.parse(localStorage.getItem(GUARD) || '{}') } catch { return {} } }

function Login({ onDone }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(e) {
    e.preventDefault()
    const { until = 0, n = 0 } = readGuard()
    if (until > Date.now()) return setErr(`Terlalu banyak percobaan. Coba lagi dalam ${Math.ceil((until - Date.now()) / 1000)} detik.`)
    setBusy(true); setErr('')
    try {
      const u = await api.auth.signIn(email.trim(), password)
      localStorage.removeItem(GUARD)
      onDone(u)
    } catch (x) {
      const k = n + 1 // 5 kali gagal: dikunci, makin lama setiap gagal berikutnya (maks 15 menit)
      localStorage.setItem(GUARD, JSON.stringify({ n: k, until: k >= 5 ? Date.now() + Math.min(900_000, 30_000 * 2 ** (k - 5)) : 0 }))
      setErr(x.message)
    }
    setBusy(false)
  }
  return (
    <div className="login">
      <form onSubmit={submit} className="login-card">
        <span className="brand-mark"><Logo size={40} /></span>
        <h1>Masuk panel operasional</h1>
        {api.mode === 'demo' && <p className="notice">Mode demo: data hanya tersimpan di browser ini dan belum terhubung ke database.</p>}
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
  useEffect(() => { // keluar otomatis setelah 30 menit tanpa aktivitas (komputer bersama tim)
    if (!user) return
    let last = Date.now()
    const bump = () => { last = Date.now() }
    const ev = ['pointerdown', 'keydown', 'scroll']
    ev.forEach(e => window.addEventListener(e, bump, { passive: true }))
    const t = setInterval(() => { if (Date.now() - last > 1_800_000) api.auth.signOut().finally(() => setUser(null)) }, 20_000)
    return () => { ev.forEach(e => window.removeEventListener(e, bump)); clearInterval(t) }
  }, [user])

  if (user === undefined) return <p className="state">Memuat...</p>
  if (!user) return <Login onDone={setUser} />

  return (
    <div className="admin">
      <header className="admin-head">
        <div className="wrap admin-row">
          <Link to="/admin" className="brand"><span className="brand-mark"><Logo size={30} /></span><span className="brand-name">{settings.brand_name}<small> Panel operasional</small></span></Link>
          <nav className="admin-nav" aria-label="Panel operasional">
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
