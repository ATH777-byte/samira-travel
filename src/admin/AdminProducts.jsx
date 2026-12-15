import { useState } from 'react'
import { api } from '../lib/api.js'
import { useAsync } from '../lib/hooks.jsx'
import { rupiah, slugify } from '../lib/format.js'
import { DateFruit, Empty, ErrorBox, Loading } from '../components/Bits.jsx'
import { Drawer, Field, Toggle, useToast } from './ui.jsx'

const BLANK = { name: '', slug: '', variety: '', description: '', price_per_kg: '', stock_kg: 0, image_url: '', sort_order: 10, is_active: true }

function ProductForm({ initial, onSaved, onClose }) {
  const toast = useToast()
  const [f, setF] = useState({ ...BLANK, ...initial })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k, v) => setF(x => ({ ...x, [k]: v }))

  async function submit(e) {
    e.preventDefault()
    const price = Number(f.price_per_kg), stock = Number(f.stock_kg)
    if (!f.name.trim()) return setErr('Nama kurma wajib diisi.')
    if (!(price > 0)) return setErr('Harga per kg harus lebih dari 0.')
    if (!(stock >= 0)) return setErr('Stok tidak boleh negatif.')
    setErr(''); setBusy(true)
    try {
      await api.saveProduct({
        ...(initial?.id ? { id: initial.id } : {}),
        name: f.name.trim(), slug: slugify(f.slug || f.name), variety: f.variety.trim(), description: f.description.trim(),
        price_per_kg: price, stock_kg: stock, image_url: f.image_url.trim(), sort_order: Number(f.sort_order) || 0, is_active: f.is_active
      })
      toast('Kurma disimpan'); onSaved()
    } catch (x) {
      setErr(/duplicate|unique/i.test(x.message) ? 'Alamat (slug) sudah dipakai produk lain.' : x.message)
    }
    setBusy(false)
  }
  return (
    <form onSubmit={submit} className="form-grid" noValidate>
      <Field label="Nama" wide><input value={f.name} onChange={e => set('name', e.target.value)} placeholder="Kurma Majol" /></Field>
      <Field label="Jenis kurma" hint="Contoh: Medjool, Sukari, Safari, Safawi."><input value={f.variety} onChange={e => set('variety', e.target.value)} /></Field>
      <Field label="Urutan tampil" hint="Angka kecil tampil lebih dulu."><input type="number" value={f.sort_order} onChange={e => set('sort_order', e.target.value)} /></Field>
      <Field label="Harga per kg (Rp)"><input type="number" min="0" value={f.price_per_kg} onChange={e => set('price_per_kg', e.target.value)} /></Field>
      <Field label="Stok (kg)"><input type="number" min="0" value={f.stock_kg} onChange={e => set('stock_kg', e.target.value)} /></Field>
      <Field label="Deskripsi" wide><textarea rows="4" value={f.description} onChange={e => set('description', e.target.value)} /></Field>
      <Field label="Alamat gambar (opsional)" wide><input value={f.image_url} onChange={e => set('image_url', e.target.value)} placeholder="https://..." /></Field>
      <div className="field is-wide toggles"><Toggle label="Tampilkan di web" checked={f.is_active} onChange={v => set('is_active', v)} /></div>
      {err && <p className="form-err is-wide" role="alert">{err}</p>}
      <div className="form-actions is-wide">
        <button type="button" className="btn btn-quiet" onClick={onClose}>Batal</button>
        <button className="btn btn-green" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan kurma'}</button>
      </div>
    </form>
  )
}

export default function AdminProducts() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => api.listProducts(), [])
  const [edit, setEdit] = useState(null)

  async function remove(p) {
    if (!window.confirm(`Hapus "${p.name}"?`)) return
    try { await api.deleteProduct(p.id); toast('Kurma dihapus'); reload() } catch (e) { toast(e.message) }
  }
  async function quick(p, patch) {
    try { await api.saveProduct({ id: p.id, ...patch }); reload() } catch (e) { toast(e.message) }
  }

  return (
    <>
      <div className="panel-head"><h1>Kurma</h1><button className="btn btn-green" onClick={() => setEdit({})}>Tambah kurma</button></div>
      {loading && <Loading />}
      {error && <ErrorBox error={error} retry={reload} />}
      {data && data.length === 0 && <Empty title="Belum ada kurma">Tekan "Tambah kurma" untuk mengisi katalog.</Empty>}
      {data && data.length > 0 && (
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>Kurma</th><th>Harga per kg</th><th>Stok (kg)</th><th>Tampil</th><th></th></tr></thead>
            <tbody>
              {data.map(p => (
                <tr key={p.id} className={p.is_active ? '' : 'is-off'}>
                  <td><span className="cell-fruit"><DateFruit variety={p.variety} size={34} /><span><strong>{p.name}</strong><br /><span className="muted small">{p.variety}</span></span></span></td>
                  <td>{rupiah(p.price_per_kg)}</td>
                  <td>
                    <input className="inline-num" type="number" min="0" defaultValue={p.stock_kg} aria-label={`Stok ${p.name}`}
                      onBlur={e => Number(e.target.value) !== p.stock_kg && Number(e.target.value) >= 0 && quick(p, { stock_kg: Number(e.target.value) })} />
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
        <Drawer title={edit.id ? 'Ubah kurma' : 'Tambah kurma'} onClose={() => setEdit(null)}>
          <ProductForm initial={edit.id ? edit : null} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload() }} />
        </Drawer>
      )}
    </>
  )
}
