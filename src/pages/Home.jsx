import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useAsync, useSettings } from '../lib/hooks.jsx'
import { dateParts, rupiah } from '../lib/format.js'
import { displayPhone, generalMessage, waLink } from '../lib/wa.js'
import { ErrorBox, Loading, WaIcon } from '../components/Bits.jsx'
import OrderModal from '../components/OrderModal.jsx'
import PackageTicket from '../components/PackageTicket.jsx'

const STEPS = [
  ['Pilih tiket', 'Bandingkan harga, tanggal berangkat, hotel, dan maskapai. Semuanya tertulis di tiket.'],
  ['Isi nama, kirim ke WhatsApp', 'Pesan ke kami terisi otomatis: nama Anda, paket yang dipilih, dan biodata paketnya.'],
  ['Konfirmasi dan pembayaran', 'Tim kami memastikan kursi tersedia lalu menjelaskan cara pembayaran dan dokumen.'],
  ['Berangkat', 'Kami mendampingi persiapan sampai hari keberangkatan.']
]
const FAQ = [
  ['Apakah harus membayar saat memesan di web?', 'Tidak. Tombol pesan hanya membuka WhatsApp dengan pesan yang sudah terisi. Pembayaran diatur langsung dengan tim kami.'],
  ['Dokumen apa yang perlu disiapkan?', 'Umumnya paspor dengan masa berlaku minimal 6 bulan dari tanggal berangkat, pas foto, dan dokumen kesehatan. Daftar lengkap kami kirim setelah Anda memesan.'],
  ['Bagaimana kalau jadwal atau harga berubah?', 'Tim operasional memperbarui jadwal, harga, dan sisa kursi di web. Sebelum membayar, kami selalu mengonfirmasi ulang lewat WhatsApp.'],
  ['Bisa berangkat bersama keluarga?', 'Bisa. Isi jumlah jamaah saat memesan, dan sebutkan kebutuhan khusus seperti kursi roda di chat.']
]

export default function Home() {
  const { settings: s } = useSettings()
  const pk = useAsync(() => api.listPackages({ activeOnly: true }), [])
  const [order, setOrder] = useState(null)
  const list = pk.data || []
  const wa = s.whatsapp ? waLink(s.whatsapp, generalMessage()) : '/kontak'

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-text">
            <p className="eyebrow">Paket umrah{s.ppiu_number ? ` · Izin PPIU ${s.ppiu_number}` : ''}</p>
            <h1>Pilih tiket umrahmu. Harga dan jadwalnya tertulis jelas.</h1>
            <p className="hero-lead">Empat pilihan paket dengan hotel, maskapai, dan tanggal berangkat yang terbuka. Pesan lewat WhatsApp, tim kami menemani sampai berangkat.</p>
            <div className="hero-cta">
              <a className="btn btn-green" href="#paket">Lihat tiket</a>
              <a className="btn btn-quiet" href={wa} target={s.whatsapp ? '_blank' : undefined} rel="noreferrer"><WaIcon /> {s.whatsapp ? displayPhone(s.whatsapp) : 'Tanya lewat WhatsApp'}</a>
            </div>
          </div>
          <aside className="board" aria-label="Daftar harga paket">
            <p className="board-label">Daftar harga</p>
            {pk.loading && <Loading />}
            {pk.error && <ErrorBox error={pk.error} retry={pk.reload} />}
            <ol>
              {list.map(p => {
                const d = dateParts(p.departure_date)
                return (
                  <li key={p.id}>
                    <a href={`#${p.slug}`}>
                      <span className="board-name">{p.name}</span>
                      <span className="board-meta">{p.duration_days} hari · berangkat {d.day} {d.month} {d.year}</span>
                      <strong>{rupiah(p.price)}</strong>
                    </a>
                  </li>
                )
              })}
            </ol>
            <p className="board-foot">Harga per orang. Sisa kursi tertera di tiket.</p>
          </aside>
        </div>
      </section>

      <section className="section" id="paket">
        <div className="wrap">
          <div className="section-head">
            <h2>Tiket paket umrah</h2>
            <Link to="/paket" className="link">Bandingkan paket</Link>
          </div>
          {pk.loading && <Loading />}
          <div className="ticket-list">
            {list.map(p => <PackageTicket key={p.id} pkg={p} onOrder={x => setOrder({ item: x })} />)}
          </div>
        </div>
      </section>

      <section className="section section-tint">
        <div className="wrap">
          <h2>Cara memesan</h2>
          <ol className="steps">
            {STEPS.map(([t, d], i) => <li key={t}><span className="step-n">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap faq-wrap">
          <h2>Pertanyaan yang sering diajukan</h2>
          <div className="faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap cta-row">
          <h2>Masih ragu memilih paket?</h2>
          <a className="btn btn-light" href={wa} target={s.whatsapp ? '_blank' : undefined} rel="noreferrer"><WaIcon /> Konsultasi lewat WhatsApp</a>
        </div>
      </section>

      {order && <OrderModal item={order.item} onClose={() => setOrder(null)} />}
    </>
  )
}
