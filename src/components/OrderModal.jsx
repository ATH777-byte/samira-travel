import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api.js'
import { useSettings } from '../lib/hooks.jsx'
import { rupiah } from '../lib/format.js'
import { generalMessage, normalizePhone, packageMessage, waLink } from '../lib/wa.js'
import { WaIcon } from './Bits.jsx'

// Perlindungan spam di sisi peramban (lapis pertama). Lapis kedua ada di database: supabase/anti-spam.sql
const LOG = 'umroh_order_log'
const UNSAFE = /[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g // eslint-disable-line no-control-regex
const clean = (v, max) => String(v || '').replace(UNSAFE, '').replace(/\s+/g, ' ').trim().slice(0, max)
const readLog = () => { try { return JSON.parse(localStorage.getItem(LOG) || '[]').filter(t => Date.now() - t < 3600_000) } catch { return [] } }

export default function OrderModal({ item, onClose }) {
  const { settings } = useSettings()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [qty, setQty] = useState(1)
  const [trap, setTrap] = useState('') // kolom jebakan: manusia tidak melihatnya, bot mengisinya
  const [err, setErr] = useState('')
  const [link, setLink] = useState('')
  const opened = useRef(Date.now())
  const first = useRef(null)

  useEffect(() => {
    first.current?.focus()
    const onKey = e => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])

  const total = item.price * (Number(qty) || 0)

  function submit(e) {
    e.preventDefault()
    if (trap) return setLink('#') // bot: pura-pura berhasil, tidak ada yang dikirim
    const n = clean(name, 80)
    const digits = normalizePhone(clean(phone, 20))
    const q = Math.floor(Number(qty) || 0)
    if (!/^[\p{L}][\p{L}\s.'-]{1,79}$/u.test(n)) return setErr('Tulis nama lengkap Anda dengan huruf saja.')
    if (!/^628\d{8,12}$/.test(digits)) return setErr('Nomor HP belum benar. Contoh: 0812 3456 7890.')
    if (q < 1 || q > 20) return setErr('Jumlah jamaah antara 1 sampai 20 orang.')
    if (!settings.whatsapp) return setErr('Nomor WhatsApp travel belum diatur. Hubungi admin.')
    if (Date.now() - opened.current < 2500) return setErr('Periksa kembali data Anda, lalu tekan tombol sekali lagi.')
    const log = readLog()
    if (log.length && Date.now() - log[log.length - 1] < 45_000) return setErr('Tunggu sebentar sebelum mengirim pesanan berikutnya.')
    if (log.length >= 5) return setErr('Batas pesanan dari perangkat ini sudah tercapai. Silakan chat WhatsApp kami langsung.')
    setErr('')
    localStorage.setItem(LOG, JSON.stringify([...log, Date.now()]))
    const text = packageMessage({ pkg: item, name: n, phone: digits, pax: q })
    const url = waLink(settings.whatsapp, text || generalMessage())
    setLink(url)
    window.open(url, '_blank') // dari klik langsung agar tidak diblokir peramban
    api.createInquiry({ kind: 'package', item_id: item.id, item_name: item.name, item_price: item.price, name: n, phone: digits, quantity: q, message: text }).catch(() => {})
  }

  return (
    <div className="modal-back" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="order-title">
        <button className="modal-x" onClick={onClose} aria-label="Tutup">×</button>
        <h2 id="order-title">{link ? 'WhatsApp sudah dibuka' : `Pesan ${item.name}`}</h2>
        {link ? (
          <div className="modal-done">
            <p>Pesan sudah terisi dengan nama dan data paket. Tinggal tekan kirim di WhatsApp, lalu tim kami membalas dan menjelaskan pembayarannya.</p>
            {link !== '#' && <><p className="muted">Kalau WhatsApp tidak terbuka, tekan tombol di bawah.</p>
            <a className="btn btn-wa" href={link} target="_blank" rel="noreferrer"><WaIcon /> Buka WhatsApp</a></>}
            <button className="btn btn-quiet" onClick={onClose}>Tutup</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="modal-item"><strong>{item.name}</strong><span>{rupiah(item.price)} per orang</span></div>
            <label>Nama lengkap
              <input ref={first} value={name} maxLength={80} onChange={e => setName(e.target.value)} autoComplete="name" placeholder="Sesuai paspor atau KTP" />
            </label>
            <label>Nomor HP (WhatsApp)
              <input value={phone} maxLength={20} onChange={e => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="0812 3456 7890" />
            </label>
            <label>Jumlah jamaah
              <input type="number" min="1" max="20" value={qty} onChange={e => setQty(e.target.value)} />
            </label>
            <div className="hp" aria-hidden="true"><label>Situs web<input tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} /></label></div>
            <p className="modal-total">Perkiraan total <strong>{rupiah(total)}</strong></p>
            {err && <p className="form-err" role="alert">{err}</p>}
            <button className="btn btn-wa btn-block" type="submit"><WaIcon /> Lanjut ke WhatsApp</button>
            <p className="muted small">Belum ada uang yang diminta di tahap ini. Pembayaran diatur langsung dengan tim kami.</p>
          </form>
        )}
      </div>
    </div>
  )
}
