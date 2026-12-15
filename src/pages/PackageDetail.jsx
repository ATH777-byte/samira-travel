import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useAsync } from '../lib/hooks.jsx'
import { dateLong, rupiah, toLines } from '../lib/format.js'
import { Empty, ErrorBox, Loading, WaIcon } from '../components/Bits.jsx'
import OrderModal from '../components/OrderModal.jsx'
import { Seats } from '../components/PackageTicket.jsx'

export default function PackageDetail() {
  const { slug } = useParams()
  const { data: p, loading, error, reload } = useAsync(() => api.getPackage(slug), [slug])
  const [order, setOrder] = useState(false)

  if (loading) return <div className="page wrap"><Loading /></div>
  if (error) return <div className="page wrap"><ErrorBox error={error} retry={reload} /></div>
  if (!p) return <div className="page wrap"><Empty title="Paket tidak ditemukan"><Link className="link" to="/paket">Kembali ke daftar paket</Link></Empty></div>

  const full = p.seats_left <= 0
  return (
    <div className="page">
      <div className="wrap">
        <Link to="/paket" className="back">Semua paket</Link>
        <h1>{p.name}</h1>
        {p.tagline && <p className="lead">{p.tagline}</p>}

        <div className="detail-grid">
          <div className="detail-main">
            <section>
              <h2>Ringkasan</h2>
              <dl className="sheet">
                <div><dt>Tanggal berangkat</dt><dd>{dateLong(p.departure_date)}</dd></div>
                <div><dt>Durasi</dt><dd>{p.duration_days} hari</dd></div>
                <div><dt>Berangkat dari</dt><dd>{p.departure_city}</dd></div>
                <div><dt>Maskapai</dt><dd>{p.airline}</dd></div>
                <div><dt>Hotel Makkah</dt><dd>{p.hotel_makkah}</dd></div>
                <div><dt>Hotel Madinah</dt><dd>{p.hotel_madinah}</dd></div>
              </dl>
            </section>

            {toLines(p.facilities).length > 0 && (
              <section>
                <h2>Sudah termasuk</h2>
                <ul className="checks">{toLines(p.facilities).map(f => <li key={f}>{f}</li>)}</ul>
              </section>
            )}

            {toLines(p.itinerary).length > 0 && (
              <section>
                <h2>Rencana perjalanan</h2>
                <ol className="timeline">{toLines(p.itinerary).map(i => <li key={i}>{i}</li>)}</ol>
              </section>
            )}

            <section>
              <h2>Sebelum mendaftar</h2>
              <p>Umumnya diperlukan paspor dengan masa berlaku minimal 6 bulan dari tanggal keberangkatan dan pas foto. Tim kami menyampaikan daftar dokumen lengkap lewat WhatsApp setelah Anda memesan.</p>
            </section>
          </div>

          <aside className="buy">
            <small>Harga per orang</small>
            <strong className="buy-price">{rupiah(p.price)}</strong>
            <Seats quota={p.quota} left={p.seats_left} />
            <button className="btn btn-wa btn-block" onClick={() => setOrder(true)}>
              <WaIcon /> {full ? 'Tanya daftar tunggu' : 'Pesan lewat WhatsApp'}
            </button>
            <p className="muted small">Pesan ke WhatsApp terisi otomatis dengan data paket ini. Pembayaran diatur langsung dengan tim kami.</p>
          </aside>
        </div>
      </div>
      {order && <OrderModal kind="package" item={p} onClose={() => setOrder(false)} />}
    </div>
  )
}
