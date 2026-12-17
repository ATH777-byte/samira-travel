import { useEffect, useMemo, useState } from 'react'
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
const PERKS = [
  ['M3 12V4h8l9 9-8 8-9-9zM7.5 8.5h.01', 'Harga tertulis jelas', 'Harga per orang dan perkiraan total langsung terlihat, tanpa harus bertanya dulu.'],
  ['M5 6h14v14H5zM5 10h14M9 3v4M15 3v4', 'Jadwal terbuka', 'Tanggal berangkat, durasi, dan sisa kursi diperbarui oleh tim operasional.'],
  ['M4 5h16v11H9l-5 4V5z', 'Pesan lewat WhatsApp', 'Satu klik, pesan sudah terisi nama Anda dan biodata paket yang dipilih.'],
  ['M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 11a2.5 2.5 0 100-5M17.5 14.2c2.2.5 3.5 2.4 3.5 4.8', 'Dibimbing sampai selesai', 'Paket menyertakan pembimbing ibadah. Fasilitas lengkap tertera di tiap paket.']
]
const DOCS = ['Paspor, masa berlaku minimal 6 bulan dari tanggal berangkat', 'Pas foto terbaru berlatar putih', 'KTP dan Kartu Keluarga', 'Buku nikah (bagi pasangan yang berangkat bersama)', 'Sertifikat vaksin meningitis dan dokumen kesehatan', 'Dokumen mahram bila diperlukan']
const ROWS = [['Harga per orang', p => rupiah(p.price)], ['Durasi', p => `${p.duration_days} hari`], ['Berangkat', p => { const d = dateParts(p.departure_date); return `${d.day} ${d.month} ${d.year}` }], ['Dari', p => p.departure_city], ['Maskapai', p => p.airline], ['Hotel Makkah', p => p.hotel_makkah], ['Hotel Madinah', p => p.hotel_madinah], ['Sisa kursi', p => `${p.seats_left} dari ${p.quota}`]]

const Ico = ({ d }) => <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const Skyline = () => (
  <svg className="skyline" viewBox="0 0 1200 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g fill="#0b5ea8">
    <path d="M480 170v-44a120 120 0 0 1 240 0v44z" opacity=".16"/><path d="M596 6h8v-10h-8z" opacity=".2"/>
    <path d="M380 170V74l10-30 10 30v96zM800 170V74l10-30 10 30v96z" opacity=".2"/>
    <path d="M250 170v-26a50 50 0 0 1 100 0v26zM850 170v-26a50 50 0 0 1 100 0v26z" opacity=".13"/>
    <path d="M1060 150V64h30v86zM1050 64h50l-25-32z" opacity=".15"/><path d="M0 150h1200v20H0z" opacity=".12"/></g></svg>
)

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
  const [calc, setCalc] = useState({ id: '', pax: 2 })
  const [docs, setDocs] = useState(() => { try { return JSON.parse(localStorage.getItem('umroh_docs') || '[]') } catch { return [] } })
  const toggleDoc = i => setDocs(d => { const n = d.includes(i) ? d.filter(x => x !== i) : [...d, i]; try { localStorage.setItem('umroh_docs', JSON.stringify(n)) } catch { /* abaikan */ } return n })
  const next = useMemo(() => [...list].filter(p => new Date(p.departure_date) >= new Date(new Date().toDateString())).sort((a, b) => a.departure_date.localeCompare(b.departure_date))[0], [list])
  const daysLeft = next ? Math.ceil((new Date(next.departure_date) - new Date(new Date().toDateString())) / 86400000) : 0
  const cheapest = list.length ? Math.min(...list.map(p => p.price)) : 0
  const picked = list.find(p => p.id === calc.id) || list[0]
  const pax = Math.min(20, Math.max(1, Number(calc.pax) || 1))
  useEffect(() => { // animasi muncul saat digulir
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: 0.1 })
    document.querySelectorAll('.reveal').forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [list.length])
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
            {next && <a className="countdown" href={`#${next.slug}`}><span className="cd-n">{daysLeft}</span><span className="cd-t"><b>hari lagi</b>Keberangkatan terdekat: {next.name}, sisa {next.seats_left} kursi</span></a>}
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
        <Skyline />
      </section>

      <section className="perks"><div className="wrap perks-grid">
        {PERKS.map(([d, t, x]) => <div key={t} className="perk reveal"><span className="perk-ico"><Ico d={d} /></span><h3>{t}</h3><p>{x}</p></div>)}
      </div></section>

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

      {list.length > 1 && <section className="section" id="bandingkan">
        <div className="wrap reveal">
          <div className="section-head"><h2>Bandingkan paket</h2></div>
          <div className="compare-wrap"><table className="compare">
            <thead><tr><th /> {list.map(p => <th key={p.id}>{p.name}{p.price === cheapest && <em>Termurah</em>}</th>)}</tr></thead>
            <tbody>
              {ROWS.map(([l, f]) => <tr key={l}><th scope="row">{l}</th>{list.map(p => <td key={p.id}>{f(p)}</td>)}</tr>)}
              <tr><th /> {list.map(p => <td key={p.id}><button className="btn btn-wa btn-sm" onClick={() => setOrder({ item: p })}>Pesan</button></td>)}</tr>
            </tbody>
          </table></div>
          {picked && <div className="calc">
            <div><h3>Hitung perkiraan biaya</h3><p className="muted">Pilih paket dan jumlah jamaah. Biaya akhir dikonfirmasi tim kami.</p></div>
            <label>Paket<select value={picked.id} onChange={e => setCalc(c => ({ ...c, id: e.target.value }))}>{list.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
            <label>Jamaah<input type="number" min="1" max="20" value={calc.pax} onChange={e => setCalc(c => ({ ...c, pax: e.target.value }))} /></label>
            <div className="calc-total"><span>Perkiraan total</span><strong>{rupiah(picked.price * pax)}</strong></div>
          </div>}
        </div>
      </section>}

      <section className="section section-tint">
        <div className="wrap docs reveal">
          <div><h2>Siapkan dokumen dari sekarang</h2><p className="muted">Ceklis umum untuk persiapan. Persyaratan bisa berbeda untuk tiap jamaah, tim kami akan menyesuaikan.</p>
            <div className="docs-bar" role="progressbar" aria-valuenow={docs.length} aria-valuemax={DOCS.length}><i style={{ width: `${(docs.length / DOCS.length) * 100}%` }} /></div>
            <p className="docs-count">{docs.length} dari {DOCS.length} siap</p></div>
          <ul className="docs-list">{DOCS.map((t, i) => <li key={t}><label><input type="checkbox" checked={docs.includes(i)} onChange={() => toggleDoc(i)} /><span>{t}</span></label></li>)}</ul>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Cara memesan</h2>
          <ol className="steps reveal">
            {STEPS.map(([t, d], i) => <li key={t}><span className="step-n">{i + 1}</span><h3>{t}</h3><p>{d}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap faq-wrap">
          <h2>Pertanyaan yang sering diajukan</h2>
          <div className="faq reveal">{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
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
