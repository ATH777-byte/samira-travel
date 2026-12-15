import { useEffect, useRef, useState } from 'react'
import { api } from '../lib/api.js'
import { useSettings } from '../lib/hooks.jsx'
import { rupiah } from '../lib/format.js'
import { generalMessage, normalizePhone, packageMessage, productMessage, waLink } from '../lib/wa.js'
import { WaIcon } from './Bits.jsx'

// kind: 'package' | 'product'. Pesan WhatsApp terisi otomatis dari data paket di web.
export default function OrderModal({ kind, item, onClose }) {
  const { settings } = useSettings()
  const isPkg = kind === 'package'
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [qty, setQty] = useState(isPkg ? 1 : 1)
  const [err, setErr] = useState('')
  const [link, setLink] = useState('')
  const first = useRef(null)

  useEffect(() => {
    first.current?.focus()
    const onKey = e => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const unit = isPkg ? item.price : item.price_per_kg
  const total = unit * (Number(qty) || 0)

  function submit(e) {
    e.preventDefault()
    const n = name.trim()
    const digits = normalizePhone(phone)
    const q = Math.max(1, Math.floor(Number(qty) || 0))
    if (n.length < 2) return setErr('Tulis nama lengkap Anda.')
    if (digits.length < 10 || digits.length > 15) return setErr('Nomor telepon belum benar. Contoh: 0812 3456 7890.')
    if (!settings.whatsapp) return setErr('Nomor WhatsApp travel belum diatur. Hubungi admin.')
    setErr('')
    const text = isPkg
      ? packageMessage({ pkg: item, name: n, phone: digits, pax: q })
      : productMessage({ product: item, name: n, phone: digits, qty: q })
    const url = waLink(settings.whatsapp, text || generalMessage())
    setLink(url)
    // Buka WhatsApp langsung dari klik (agar tidak diblokir browser), lalu catat pesanan di latar belakang.
    window.open(url, '_blank')
    api
      .createInquiry({
        kind,
        item_id: item.id,
        item_name: item.name,
        item_price: unit,
        name: n,
        phone: digits,
        quantity: q,
        message: text
      })
      .catch(() => {})
  }

  return (
    <div className="modal-back" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="order-title">
        <button className="modal-x" onClick={onClose} aria-label="Tutup">×</button>
        <h2 id="order-title">{link ? 'WhatsApp sudah dibuka' : isPkg ? 'Pesan paket lewat WhatsApp' : 'Pesan kurma lewat WhatsApp'}</h2>

        {link ? (
          <div className="modal-done">
            <p>Pesan sudah terisi dengan data {isPkg ? 'paket' : 'produk'}. Tinggal tekan kirim di WhatsApp, lalu tim kami membalas dan menjelaskan pembayarannya.</p>
            <p className="muted">Kalau WhatsApp tidak terbuka, tekan tombol di bawah.</p>
            <a className="btn btn-wa" href={link} target="_blank" rel="noreferrer"><WaIcon /> Buka WhatsApp</a>
            <button className="btn btn-quiet" onClick={onClose}>Tutup</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <div className="modal-item">
              <strong>{item.name}</strong>
              <span>{rupiah(unit)} {isPkg ? 'per orang' : 'per kg'}</span>
            </div>
            <label>
              Nama lengkap
              <input ref={first} value={name} onChange={e => setName(e.target.value)} autoComplete="name" placeholder="Sesuai paspor atau KTP" />
            </label>
            <label>
              Nomor telepon
              <input value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" placeholder="0812 3456 7890" />
            </label>
            <label>
              {isPkg ? 'Jumlah jamaah' : 'Jumlah (kg)'}
              <input type="number" min="1" max={isPkg ? 20 : 500} value={qty} onChange={e => setQty(e.target.value)} />
            </label>
            <p className="modal-total">Perkiraan total <strong>{rupiah(total)}</strong></p>
            {err && <p className="form-err" role="alert">{err}</p>}
            <button className="btn btn-wa btn-block" type="submit"><WaIcon /> Lanjut ke WhatsApp</button>
            <p className="muted small">Pembayaran diatur langsung dengan tim kami di WhatsApp. Belum ada uang yang diminta di tahap ini.</p>
          </form>
        )}
      </div>
    </div>
  )
}
