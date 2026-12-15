import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { useSettings } from '../lib/hooks.jsx'
import { normalizePhone } from '../lib/wa.js'
import { Field, useToast } from './ui.jsx'

export default function AdminSettings() {
  const toast = useToast()
  const { settings, reload } = useSettings()
  const [f, setF] = useState(settings)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => setF(settings), [settings.brand_name, settings.whatsapp]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k, v) => setF(x => ({ ...x, [k]: v }))

  async function submit(e) {
    e.preventDefault()
    if (!f.brand_name.trim()) return setErr('Nama travel wajib diisi.')
    const wa = normalizePhone(f.whatsapp)
    if (f.whatsapp && (wa.length < 10 || wa.length > 15)) return setErr('Nomor WhatsApp belum benar. Contoh: 0812 3456 7890.')
    setErr(''); setBusy(true)
    try {
      await api.saveSettings({
        brand_name: f.brand_name.trim(), tagline: f.tagline.trim(), whatsapp: wa, address: f.address.trim(),
        email: f.email.trim(), instagram: f.instagram.trim(), ppiu_number: f.ppiu_number.trim(), hours: f.hours.trim()
      })
      await reload(); toast('Pengaturan disimpan')
    } catch (x) { setErr(x.message) }
    setBusy(false)
  }

  return (
    <>
      <h1>Pengaturan</h1>
      <form onSubmit={submit} className="panel form-grid" noValidate>
        <Field label="Nama travel"><input value={f.brand_name} onChange={e => set('brand_name', e.target.value)} /></Field>
        <Field label="Kalimat singkat"><input value={f.tagline} onChange={e => set('tagline', e.target.value)} /></Field>
        <Field label="Nomor WhatsApp" hint="Tombol pesan di web membuka chat ke nomor ini. Boleh ditulis 0812..., otomatis diubah ke format 62."><input value={f.whatsapp} onChange={e => set('whatsapp', e.target.value)} inputMode="tel" /></Field>
        <Field label="Nomor izin PPIU" hint="Ditampilkan di footer dan halaman tentang."><input value={f.ppiu_number} onChange={e => set('ppiu_number', e.target.value)} /></Field>
        <Field label="Alamat kantor" wide><textarea rows="2" value={f.address} onChange={e => set('address', e.target.value)} /></Field>
        <Field label="Email"><input type="email" value={f.email} onChange={e => set('email', e.target.value)} /></Field>
        <Field label="Instagram"><input value={f.instagram} onChange={e => set('instagram', e.target.value)} placeholder="@namatravel" /></Field>
        <Field label="Jam layanan" wide><input value={f.hours} onChange={e => set('hours', e.target.value)} /></Field>
        {err && <p className="form-err is-wide" role="alert">{err}</p>}
        <div className="form-actions is-wide"><button className="btn btn-green" disabled={busy}>{busy ? 'Menyimpan...' : 'Simpan pengaturan'}</button></div>
      </form>
    </>
  )
}
