import { Link } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useAsync, useSettings } from '../lib/hooks.jsx'
import { dateTime, statusLabel } from '../lib/format.js'
import { ErrorBox, Loading } from '../components/Bits.jsx'

export default function Dashboard() {
  const { settings: s } = useSettings()
  const { data, loading, error, reload } = useAsync(async () => {
    const [packages, products, inquiries] = await Promise.all([api.listPackages(), api.listProducts(), api.listInquiries()])
    return { packages, products, inquiries }
  }, [])
  if (loading) return <Loading />
  if (error) return <ErrorBox error={error} retry={reload} />
  const { packages, products, inquiries } = data
  const today = new Date().toISOString().slice(0, 10)
  const live = packages.filter(p => p.is_active && p.departure_date >= today)
  const fresh = inquiries.filter(i => i.status === 'baru')
  const seats = live.reduce((n, p) => n + Math.max(0, p.seats_left), 0)

  const todo = [
    !s.whatsapp && ['Isi nomor WhatsApp travel', 'Tanpa nomor ini, tombol pesan tidak bisa membuka WhatsApp.'],
    !s.ppiu_number && ['Isi nomor izin PPIU', 'Penyelenggara umrah wajib menampilkan nomor izinnya.'],
    !s.address && ['Isi alamat kantor', 'Alamat tampil di halaman kontak dan footer.'],
    live.length === 0 && ['Tambahkan paket yang akan berangkat', 'Belum ada paket aktif dengan tanggal berangkat ke depan.']
  ].filter(Boolean)

  return (
    <>
      <h1>Ringkasan</h1>
      <div className="stats">
        <div><strong>{fresh.length}</strong><span>Pemesanan baru</span></div>
        <div><strong>{live.length}</strong><span>Paket akan berangkat</span></div>
        <div><strong>{seats}</strong><span>Kursi masih tersedia</span></div>
        <div><strong>{products.filter(p => p.is_active).length}</strong><span>Kurma dijual</span></div>
      </div>

      {todo.length > 0 && (
        <section className="panel">
          <h2>Yang perlu dilengkapi</h2>
          <ul className="todo">
            {todo.map(([t, d]) => <li key={t}><strong>{t}</strong><span>{d}</span></li>)}
          </ul>
          <Link className="link" to="/admin/pengaturan">Buka pengaturan</Link>
        </section>
      )}

      <section className="panel">
        <div className="panel-head"><h2>Pemesanan terbaru</h2><Link className="link" to="/admin/pemesanan">Lihat semua</Link></div>
        {inquiries.length === 0 ? (
          <p className="muted">Belum ada pemesanan. Setiap calon jamaah yang menekan tombol WhatsApp akan tercatat di sini.</p>
        ) : (
          <table className="table">
            <thead><tr><th>Waktu</th><th>Nama</th><th>Yang dipesan</th><th>Status</th></tr></thead>
            <tbody>
              {inquiries.slice(0, 6).map(i => (
                <tr key={i.id}><td>{dateTime(i.created_at)}</td><td>{i.name}</td><td>{i.item_name}</td><td><span className={'tag tag-' + i.status}>{statusLabel(i.status)}</span></td></tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  )
}
