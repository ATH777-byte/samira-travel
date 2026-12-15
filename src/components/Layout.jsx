import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useSettings } from '../lib/hooks.jsx'
import { displayPhone, generalMessage, waLink } from '../lib/wa.js'
import { Logo, WaIcon } from './Bits.jsx'

const NAV = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/paket', label: 'Paket umrah' },
  { to: '/tentang', label: 'Tentang kami' },
  { to: '/kontak', label: 'Kontak' }
]

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function Layout() {
  const { settings: s } = useSettings()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  const wa = s.whatsapp ? waLink(s.whatsapp, generalMessage()) : '/kontak'

  return (
    <>
      <ScrollTop />
      <a className="skip" href="#isi">Langsung ke isi halaman</a>
      <header className={'site-head' + (scrolled ? ' is-scrolled' : '')}>
        <div className="wrap head-row">
          <Link to="/" className="brand" aria-label={s.brand_name}>
            <span className="brand-mark"><Logo /></span>
            <span className="brand-name">{s.brand_name}</span>
          </Link>
          <button className="menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(o => !o)}>
            {open ? 'Tutup' : 'Menu'}
          </button>
          <nav id="nav" className={'nav' + (open ? ' is-open' : '')} aria-label="Utama">
            {NAV.map(n => <NavLink key={n.to} to={n.to} end={n.end}>{n.label}</NavLink>)}
            <a className="btn btn-wa btn-sm" href={wa} target={s.whatsapp ? '_blank' : undefined} rel="noreferrer"><WaIcon size={16} /> {s.whatsapp ? displayPhone(s.whatsapp) : 'Chat WhatsApp'}</a>
          </nav>
        </div>
      </header>

      <main id="isi"><Outlet /></main>

      <footer className="site-foot">
        <div className="wrap foot-grid">
          <div>
            <div className="brand brand-foot"><span className="brand-mark"><Logo /></span><span className="brand-name">{s.brand_name}</span></div>
            <p>{s.tagline}</p>
            {s.ppiu_number && <p className="foot-ppiu">Izin PPIU: {s.ppiu_number}</p>}
          </div>
          <div>
            <h4>Halaman</h4>
            <ul>{NAV.map(n => <li key={n.to}><Link to={n.to}>{n.label}</Link></li>)}</ul>
          </div>
          <div>
            <h4>Hubungi kami</h4>
            <ul>
              {s.whatsapp && <li><a href={wa} target="_blank" rel="noreferrer">WhatsApp +{s.whatsapp}</a></li>}
              {s.email && <li><a href={`mailto:${s.email}`}>{s.email}</a></li>}
              {s.instagram && <li>Instagram {s.instagram}</li>}
              {s.address && <li>{s.address}</li>}
              {s.hours && <li>{s.hours}</li>}
            </ul>
          </div>
        </div>
        <div className="wrap foot-base">
          <span>© {new Date().getFullYear()} {s.brand_name}</span>
          <Link to="/admin">Panel operasional</Link>
        </div>
      </footer>
      {s.whatsapp && <a className="wa-float" href={wa} target="_blank" rel="noreferrer" aria-label="Chat WhatsApp"><WaIcon size={26} /></a>}
    </>
  )
}
