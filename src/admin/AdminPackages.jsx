import { useState } from 'react'
import { api } from '../lib/api.js'
import { useAsync } from '../lib/hooks.jsx'
import { dateLong, rupiah, slugify, toLines } from '../lib/format.js'
import { Empty, ErrorBox, Loading } from '../components/Bits.jsx'
import { Drawer, Field, Toggle, useToast } from './ui.jsx'

const BLANK = {
  name: '', slug: '', tagline: '', price: '', duration_days: 9, departure_date: '', departure_city: 'Jakarta', airline: '',
  hotel_makkah: '', hotel_madinah: '', quota: 40, seats_left: 40, facilities: '', itinerary: '', image_url: '', is_featured: false, is_active: true
}

function PackageForm({ initial, onSaved, onClose }) {
  const toast = useToast()
  const [f, setF] = useState(() => ({ ...BLANK, ...initial, facilities: toLines(initial?.facilities).join('\n'), itinerary: toLines(initial?.itinerary).join('\n') }))
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setF(x => ({ ...x, [k]: v }))

  async function submit(e) {
    e.preventDefault()
    const price = Number(f.price), quota = Number(f.quota), left = Number(f.seats_left)
    if (!f.name.trim()) return setErr('Nama paket wajib diisi.')
    if (!(price > 0)) return setErr('Harga harus lebih dari 0.')
    if (!f.departure_date) return setErr('Tanggal berangkat wajib diisi.')
    if (!(quota >= 0) || !(left >= 0)) return setErr('Kuota dan sisa kursi tidak boleh negatif.')
    if (left > quota) return setErr('Sisa kursi tidak boleh lebih besar dari kuota.')
    setErr(''); setBusy(true)
    try {
      await api.savePackage({
        ...(initial?.id ? { id: initial.id } : {}),
        name: f.name.trim(), slug: slugify(f.slug || f.name), tagline: f.tagline.trim(), price,
        duration_days: Number(f.duration_days) || 1, departure_date: f.departure_date, departure_city: f.departure_city.trim(),
        airline: f.airline.trim(), hotel_makkah: f.hotel_makkah.trim(), hotel_madinah: f.hotel_madinah.trim(),
        quota, seats_left: left, facilities: toLines(f.facilities), itinerary: toLines(f.itinerary),
        image_url: f.image_url.trim(), is_featured: f.is_featured, is_active: f.is_active
      })
      toast('Paket disimpan'); onSaved()
    } catch (x) {
      setErr(/duplicate|unique/i.test(x.message) ? 'Alamat (slug) paket sudah dipakai paket lain. Ubah sedikit nama atau slug.' : x.message)
    }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="form-grid" noValidate>
      <Field label="Nama paket" wide><input value={f.name} onChange={e => set('name', e.target.value)} placeholder="Umrah Reguler 9 Hari" /></Field>
      <Field label="Keterangan singkat" wide><input value={f.tagline} onChange={e => set('tagline', e.target.value)} placeholder="Satu kalimat yang menjelaskan keunggulan paket" /></Field>
      <Field label="Harga per orang (Rp)"><input type="number" min="0" value={f.price} onChange={e => set('price', e.target.value)} placeholder="31500000" /></Field>
      <Field label="Durasi (hari)"><input type="number" min="1" value={f.duration_days} onChange={e => set('duration_days', e.target.value)} /></Field>
      <Field label="Tanggal berangkat"><input type="date" value={f.departure_date} onChange={e => set('departure_date', e.target.value)} /></Field>
      <Field label="Berangkat dari"><input value={f.departure_city} onChange={e => set('departure_city', e.target.value)} /></Field>
      <Field label="Maskapai"><input value={f.airline} onChange={e => set('airline', e.target.value)} /></Field>
      <Field label="Alamat halaman (slug)" hint="Kosongkan agar dibuat otomatis dari nama."><input value={f.slug} onChange={e => set('slug', e.target.value)} placeholder="umrah-reguler-9-hari" /></Field>
      <Field label="Hotel Makkah" wide><input value={f.hotel_makkah} onChange={e => set('hotel_makkah', e.target.value)} placeholder="Nama hotel, bintang, dan jarak ke Masjidil Haram" /></Field>
      <Field label="Hotel Madinah" wide><input value={f.hotel_madinah} onChange={e => set('hotel_madinah', e.target.value)} placeholder="Nama hotel, bintang, dan jarak ke Masjid Nabawi" /></Field>
      <Field label="Kuota kursi"><input type="number" min="0" value={f.quota} onChange={e => set('quota', e.target.value)} /></Field>
      <Field label="Sisa kursi"><input type="number" min="0" value={f.seats_left} onChange={e => set('seats_left', e.target.value)} /></Field>
      <Field label="Fasilitas" hint="Satu fasilitas per baris." wide><textarea rows="6" value={f.facilities} onChange={e => set('facilities', e.target.value)} /></Field>
      <Field label="Rencana perjalanan" hint="Satu hari atau tahap per baris." wide><textarea rows="6" value={f.itinerary} onChange={e => set('itinerary', e.target.value)} /></Field>
      <Field label="Alamat gambar (opsional)" wide><input value={f.image_url} onChange={e => set('image_url', e.target.value)} placeholder="https://..." /></Field>
      <div className="field is-wide toggles">
        <Toggle label="Tampilkan di web" checked={f.is_active} onChange={v => set('is_active', v)} />
        <Toggle label="Tampilkan di beranda" checked={f.is_featured} onChange={v => set('is_featured', v)} />
      </div>
      {err && <p className="form-err is-wide" role="alert">{err}</p>}
      <div className="form-actions is-wide">
        <button type="button" className="btn btn-quiet" onClick={onClose}>Batal</button>
        <button className="btn btn-green" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan paket'}</button>
      </div>
    </form>
  )
}

export default function AdminPackages() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => api.listPackages(), [])
  const [edit, setEdit] = useState(null)

  async function remove(p) {
    if (!window.confirm(`Hapus paket "${p.name}"? Tindakan ini tidak bisa dibatalkan.`)) return
    try { await api.deletePackage(p.id); toast('Paket dihapus'); reload() } catch (e) { toast(e.message) }
  }
  async function quick(p, patch) {
    try { await api.savePackage({ id: p.id, ...patch }); reload() } catch (e) { toast(e.message) }
  }

  return (
    <>
      <div className="panel-head">
        <h1>Paket umrah</h1>
        <button className="btn btn-green" onClick={() => setEdit({})}>Tambah paket</button>
      </div>
      {loading && <Loading />}
      {error && <ErrorBox error={error} retry={reload} />}
      {data && data.length === 0 && <Empty title="Belum ada paket">Tekan "Tambah paket" untuk membuat paket pertama.</Empty>}
      {data && data.length > 0 && (
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>Paket</th><th>Berangkat</th><th>Harga</th><th>Kursi</th><th>Tampil</th><th></th></tr></thead>
            <tbody>
              {data.map(p => (
                <tr key={p.id} className={p.is_active ? '' : 'is-off'}>
                  <td><strong>{p.name}</strong><br /><span className="muted small">{p.duration_days} hari, {p.airline}</span></td>
                  <td>{dateLong(p.departure_date)}</td>
                  <td>{rupiah(p.price)}</td>
                  <td>
                    <span className="stepper">
                      <button aria-label="Kurangi sisa kursi" disabled={p.seats_left <= 0} onClick={() => quick(p, { seats_left: p.seats_left - 1 })}>−</button>
                      <b>{p.seats_left}</b><span className="muted">/{p.quota}</span>
                      <button aria-label="Tambah sisa kursi" disabled={p.seats_left >= p.quota} onClick={() => quick(p, { seats_left: p.seats_left + 1 })}>+</button>
                    </span>
                  </td>
                  <td><input type="checkbox" aria-label={`Tampilkan ${p.name} di web`} checked={p.is_active} onChange={e => quick(p, { is_active: e.target.checked })} /></td>
                  <td className="row-actions"><button className="btn btn-quiet btn-sm" onClick={() => setEdit(p)}>Ubah</button><button className="btn btn-danger btn-sm" onClick={() => remove(p)}>Hapus</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {edit && (
        <Drawer title={edit.id ? 'Ubah paket' : 'Tambah paket'} onClose={() => setEdit(null)}>
          <PackageForm initial={edit.id ? edit : null} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload() }} />
        </Drawer>
      )}
    </>
  )
}
