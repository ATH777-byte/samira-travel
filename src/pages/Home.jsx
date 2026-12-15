import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useAsync, useSettings } from '../lib/hooks.jsx'
import { rupiah } from '../lib/format.js'
import { generalMessage, waLink } from '../lib/wa.js'
import { DateFruit, ErrorBox, Loading, WaIcon } from '../components/Bits.jsx'
import OrderModal from '../components/OrderModal.jsx'
import PackageTicket from '../components/PackageTicket.jsx'

const STEPS = [
  { t: 'Pilih paket', d: 'Bandingkan tanggal berangkat, hotel, maskapai, dan harga. Semua tertulis jelas di setiap paket.' },
  { t: 'Kirim pesan WhatsApp', d: 'Isi nama dan nomor telepon. Pesan ke kami terisi otomatis dengan data paket yang Anda pilih.' },
  { t: 'Konfirmasi dan bayar lewat WhatsApp', d: 'Tim kami memastikan kursi tersedia, lalu menjelaskan cara pembayaran dan dokumen yang diperlukan.' },
  { t: 'Siapkan dokumen dan berangkat', d: 'Kami mendampingi persiapan sampai hari keberangkatan.' }
]

const FAQ = [
  ['Apakah harus membayar saat mengisi formulir di web?', 'Tidak. Formulir hanya membuka WhatsApp dengan pesan yang sudah terisi. Pembayaran diatur langsung dengan tim kami di WhatsApp.'],
  ['Dokumen apa yang perlu disiapkan?', 'Umumnya paspor dengan masa berlaku minimal 6 bulan dari tanggal keberangkatan, pas foto, dan dokumen kesehatan. Tim kami menyampaikan daftar lengkapnya setelah Anda memesan.'],
  ['Bagaimana kalau jadwal atau harga berubah?', 'Jadwal, harga, dan sisa kursi di web diperbarui oleh tim kami. Sebelum membayar, kami selalu mengonfirmasi ulang lewat WhatsApp.'],
  ['Bisa berangkat bersama keluarga atau orang tua?', 'Bisa. Isi jumlah jamaah saat memesan, dan sebutkan kebutuhan khusus seperti kursi roda di chat.']
]

export default function Home() {
  const { settings: s } = useSettings()
  const pk = useAsync(() => api.listPackages({ activeOnly: true }), [])
  const pr = useAsync(() => api.listProducts({ activeOnly: true }), [])
  const [order, setOrder] = useState(null)

  const today = new Date().toISOString().slice(0, 10)
  const upcoming = (pk.data || []).filter(p => p.departure_date >= today)
  const next = upcoming[0]
  const featured = upcoming.filter(p => p.is_featured).slice(0, 3)
  const wa = s.whatsapp ? waLink(s.whatsapp, generalMessage()) : '/kontak'

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-text">
            <h1>Berangkat umrah dengan jadwal, hotel, dan harga yang jelas.</h1>
            <p>Pilih paket, kirim pesan lewat WhatsApp, dan tim kami membantu sampai pembayaran dan keberangkatan.</p>
            <div className="hero-cta">
              <Link className="btn btn-light" to="/paket">Lihat semua paket</Link>
              <a className="btn btn-ghost" href={wa} target={s.whatsapp ? '_blank' : undefined} rel="noreferrer"><WaIcon /> Tanya lewat WhatsApp</a>
            </div>
          </div>
          <div className="hero-ticket">
            <p className="hero-ticket-label">Keberangkatan terdekat</p>
            {pk.loading && <Loading />}
            {pk.error && <ErrorBox error={pk.error} retry={pk.reload} />}
            {!pk.loading && !next && !pk.error && <p className="hero-empty">Jadwal baru segera diumumkan. Hubungi kami untuk info terbaru.</p>}
            {next && <PackageTicket pkg={next} compact onOrder={p => setOrder({ kind: 'package', item: p })} />}
          </div>
        </div>
      </section>

      <section className="trust">
        <div className="wrap trust-row">
          <p><strong>Bayar lewat WhatsApp</strong> Tidak ada pembayaran di web, semuanya diurus langsung oleh tim kami.</p>
          <p><strong>Data paket terbuka</strong> Tanggal, hotel, maskapai, dan sisa kursi tertulis di setiap paket.</p>
          <p><strong>{s.ppiu_number ? `Izin PPIU ${s.ppiu_number}` : 'Pendampingan penuh'}</strong> {s.ppiu_number ? 'Terdaftar sebagai penyelenggara perjalanan ibadah umrah.' : 'Dari pendaftaran sampai kembali ke tanah air.'}</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>Paket yang akan berangkat</h2>
            <Link to="/paket" className="link">Lihat semua paket</Link>
          </div>
          {pk.loading && <Loading />}
          <div className="ticket-list">
            {featured.map(p => <PackageTicket key={p.id} pkg={p} onOrder={x => setOrder({ kind: 'package', item: x })} />)}
          </div>
        </div>
      </section>

      <section className="section section-tint">
        <div className="wrap">
          <h2>Cara memesan</h2>
          <ol className="steps">
            {STEPS.map((x, i) => (
              <li key={x.t}>
                <span className="step-n">{i + 1}</span>
                <h3>{x.t}</h3>
                <p>{x.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section kurma">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2>Oleh-oleh kurma</h2>
              <p className="lead">Pesan kurma untuk keluarga dan kerabat, bisa digabung dengan paket umrah.</p>
            </div>
            <Link to="/kurma" className="link">Lihat semua kurma</Link>
          </div>
          {pr.loading && <Loading />}
          <ul className="kurma-list">
            {(pr.data || []).slice(0, 4).map(p => (
              <li key={p.id}>
                <DateFruit variety={p.variety} />
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.description}</p>
                </div>
                <strong>{rupiah(p.price_per_kg)}<small> per kg</small></strong>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap faq-wrap">
          <h2>Pertanyaan yang sering diajukan</h2>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap cta-row">
          <h2>Masih ragu memilih paket?</h2>
          <a className="btn btn-light" href={wa} target={s.whatsapp ? '_blank' : undefined} rel="noreferrer"><WaIcon /> Konsultasi lewat WhatsApp</a>
        </div>
      </section>

      {order && <OrderModal kind={order.kind} item={order.item} onClose={() => setOrder(null)} />}
    </>
  )
}
