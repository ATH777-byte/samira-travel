import { Link } from 'react-router-dom'
import { dateParts, rupiah } from '../lib/format.js'
import { WaIcon } from './Bits.jsx'

export function Seats({ quota, left }) {
  const pct = quota > 0 ? Math.max(0, Math.min(100, (left / quota) * 100)) : 0
  const full = left <= 0
  const low = !full && left <= 5
  return (
    <div className={'seats' + (full ? ' is-full' : low ? ' is-low' : '')}>
      <div className="seats-bar" aria-hidden="true"><i style={{ width: pct + '%' }} /></div>
      <span>{full ? 'Kursi penuh' : low ? `Hampir penuh, sisa ${left} kursi` : `Sisa ${left} dari ${quota} kursi`}</span>
    </div>
  )
}

export default function PackageTicket({ pkg, onOrder, compact = false }) {
  const d = dateParts(pkg.departure_date)
  const full = pkg.seats_left <= 0
  return (
    <article className="ticket-wrap" id={pkg.slug}>
      <div className={'ticket' + (compact ? ' is-compact' : '')}>
        <div className="ticket-stub" aria-label={`Berangkat ${d.day} ${d.month} ${d.year}`}>
          <span className="stub-month">{d.month}</span>
          <span className="stub-day">{d.day}</span>
          <span className="stub-year">{d.year}</span>
        </div>
        <div className="ticket-body">
          <h3><Link to={`/paket/${pkg.slug}`}>{pkg.name}</Link></h3>
          {pkg.tagline && <p className="ticket-tag">{pkg.tagline}</p>}
          <dl className="facts">
            <div><dt>Durasi</dt><dd>{pkg.duration_days} hari</dd></div>
            <div><dt>Berangkat dari</dt><dd>{pkg.departure_city}</dd></div>
            <div><dt>Maskapai</dt><dd>{pkg.airline}</dd></div>
            {!compact && <div><dt>Hotel Makkah</dt><dd>{pkg.hotel_makkah}</dd></div>}
            {!compact && <div><dt>Hotel Madinah</dt><dd>{pkg.hotel_madinah}</dd></div>}
          </dl>
        </div>
        <div className="ticket-side">
          <div className="price">
            <small>Harga per orang</small>
            <strong>{rupiah(pkg.price)}</strong>
          </div>
          <Seats quota={pkg.quota} left={pkg.seats_left} />
          <div className="ticket-actions">
            <button className="btn btn-wa" onClick={() => onOrder(pkg)}>
              <WaIcon /> {full ? 'Tanya daftar tunggu' : 'Pesan lewat WhatsApp'}
            </button>
            <Link className="btn btn-quiet" to={`/paket/${pkg.slug}`}>Lihat detail</Link>
          </div>
        </div>
      </div>
    </article>
  )
}
