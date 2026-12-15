import { useSettings } from '../lib/hooks.jsx'
import { generalMessage, waLink } from '../lib/wa.js'
import { WaIcon } from '../components/Bits.jsx'

export default function Contact() {
  const { settings: s } = useSettings()
  return (
    <div className="page">
      <div className="wrap prose">
        <h1>Kontak</h1>
        <p className="lead">Cara tercepat menghubungi kami adalah lewat WhatsApp.</p>
        {s.whatsapp ? (
          <p><a className="btn btn-wa" href={waLink(s.whatsapp, generalMessage())} target="_blank" rel="noreferrer"><WaIcon /> Chat WhatsApp +{s.whatsapp}</a></p>
        ) : (
          <p className="muted">Nomor WhatsApp belum diisi oleh admin.</p>
        )}
        <dl className="sheet">
          {s.hours && <div><dt>Jam layanan</dt><dd>{s.hours}</dd></div>}
          {s.address && <div><dt>Alamat kantor</dt><dd>{s.address}</dd></div>}
          {s.email && <div><dt>Email</dt><dd><a href={`mailto:${s.email}`}>{s.email}</a></dd></div>}
          {s.instagram && <div><dt>Instagram</dt><dd>{s.instagram}</dd></div>}
          {s.ppiu_number && <div><dt>Izin PPIU</dt><dd>{s.ppiu_number}</dd></div>}
        </dl>
      </div>
    </div>
  )
}
