import { useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import { useAsync, useSettings } from '../lib/hooks.jsx'
import { dateTime, rupiah, STATUS, statusLabel } from '../lib/format.js'
import { waLink } from '../lib/wa.js'
import { Empty, ErrorBox, Loading, WaIcon } from '../components/Bits.jsx'
import { Drawer, Field, useToast } from './ui.jsx'

const csvCell = v => `"${String(v ?? '').replace(/"/g, '""')}"`
function exportCsv(rows) {
  const head = ['Waktu', 'Nama', 'Telepon', 'Jenis', 'Yang dipesan', 'Jumlah', 'Harga satuan', 'Status', 'Catatan']
  const body = rows.map(i => [dateTime(i.created_at), i.name, i.phone, i.kind === 'package' ? 'Paket umrah' : 'Kurma', i.item_name, i.quantity, i.item_price, statusLabel(i.status), i.notes])
  const csv = '\uFEFF' + [head, ...body].map(r => r.map(csvCell).join(',')).join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  a.download = `pemesanan-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

function Detail({ row, onClose, onChanged }) {
  const { settings: s } = useSettings()
  const toast = useToast()
  const [status, setStatus] = useState(row.status)
  const [notes, setNotes] = useState(row.notes || '')
  const [busy, setBusy] = useState(false)
  const follow = waLink(row.phone, `Assalamualaikum Kak ${row.name}, kami dari ${s.brand_name}. Terima kasih sudah menghubungi kami untuk ${row.item_name}. `)

  async function save() {
    setBusy(true)
    try { await api.updateInquiry(row.id, { status, notes }); toast('Tersimpan'); onChanged() } catch (e) { toast(e.message) }
    setBusy(false)
  }
  async function remove() {
    if (!window.confirm('Hapus data pemesanan ini?')) return
    try { await api.deleteInquiry(row.id); toast('Dihapus'); onChanged() } catch (e) { toast(e.message) }
  }
  return (
    <Drawer title={row.name} onClose={onClose}>
      <dl className="sheet">
        <div><dt>Waktu</dt><dd>{dateTime(row.created_at)}</dd></div>
        <div><dt>Telepon</dt><dd>+{row.phone}</dd></div>
        <div><dt>Dipesan</dt><dd>{row.item_name} ({row.kind === 'package' ? 'paket umrah' : 'kurma'})</dd></div>
        <div><dt>Jumlah</dt><dd>{row.quantity} {row.kind === 'package' ? 'jamaah' : 'kg'}</dd></div>
        <div><dt>Perkiraan total</dt><dd>{rupiah(row.item_price * row.quantity)}</dd></div>
      </dl>
      <p><a className="btn btn-wa" href={follow} target="_blank" rel="noreferrer"><WaIcon /> Hubungi lewat WhatsApp</a></p>
      <Field label="Status">
        <select value={status} onChange={e => setStatus(e.target.value)}>{STATUS.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}</select>
      </Field>
      <Field label="Catatan internal" hint="Hanya terlihat oleh admin."><textarea rows="4" value={notes} onChange={e => setNotes(e.target.value)} /></Field>
      <div className="form-actions">
        <button className="btn btn-danger" onClick={remove}>Hapus</button>
        <button className="btn btn-green" onClick={save} disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan'}</button>
      </div>
    </Drawer>
  )
}

export default function AdminInquiries() {
  const toast = useToast()
  const { data, loading, error, reload } = useAsync(() => api.listInquiries(), [])
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [open, setOpen] = useState(null)

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase()
    return (data || []).filter(i => (!status || i.status === status) && (!t || `${i.name} ${i.phone} ${i.item_name}`.toLowerCase().includes(t)))
  }, [data, q, status])

  async function setRowStatus(i, v) {
    try { await api.updateInquiry(i.id, { status: v }); reload() } catch (e) { toast(e.message) }
  }

  return (
    <>
      <div className="panel-head">
        <h1>Pemesanan</h1>
        <button className="btn btn-quiet" disabled={!rows.length} onClick={() => exportCsv(rows)}>Unduh CSV</button>
      </div>
      <div className="filters">
        <label>Cari<input value={q} onChange={e => setQ(e.target.value)} placeholder="Nama, telepon, atau paket" /></label>
        <label>Status<select value={status} onChange={e => setStatus(e.target.value)}><option value="">Semua status</option>{STATUS.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}</select></label>
      </div>
      {loading && <Loading />}
      {error && <ErrorBox error={error} retry={reload} />}
      {data && data.length === 0 && <Empty title="Belum ada pemesanan">Setiap calon jamaah yang menekan tombol WhatsApp di web akan tercatat di sini.</Empty>}
      {data && data.length > 0 && rows.length === 0 && <Empty title="Tidak ada yang cocok">Ubah kata pencarian atau pilihan status.</Empty>}
      {rows.length > 0 && (
        <div className="table-scroll">
          <table className="table">
            <thead><tr><th>Waktu</th><th>Calon jamaah</th><th>Yang dipesan</th><th>Jumlah</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {rows.map(i => (
                <tr key={i.id}>
                  <td>{dateTime(i.created_at)}</td>
                  <td><strong>{i.name}</strong><br /><span className="muted small">+{i.phone}</span></td>
                  <td>{i.item_name}<br /><span className="muted small">{i.kind === 'package' ? 'Paket umrah' : 'Kurma'}</span></td>
                  <td>{i.quantity} {i.kind === 'package' ? 'orang' : 'kg'}</td>
                  <td>
                    <select className={'status-select tag-' + i.status} value={i.status} aria-label={`Status ${i.name}`} onChange={e => setRowStatus(i, e.target.value)}>
                      {STATUS.map(x => <option key={x.value} value={x.value}>{x.label}</option>)}
                    </select>
                  </td>
                  <td className="row-actions"><button className="btn btn-quiet btn-sm" onClick={() => setOpen(i)}>Detail</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {open && <Detail row={open} onClose={() => setOpen(null)} onChanged={() => { setOpen(null); reload() }} />}
    </>
  )
}
