import { Link } from 'react-router-dom'
import { useSettings } from '../lib/hooks.jsx'

export default function About() {
  const { settings: s } = useSettings()
  return (
    <div className="page">
      <div className="wrap prose">
        <h1>Tentang {s.brand_name}</h1>
        <p className="lead">{s.tagline}.</p>
        <p>Kami membantu calon jamaah menyiapkan perjalanan umrah, mulai dari memilih paket, mengurus dokumen, sampai hari keberangkatan. Setiap paket kami tulis apa adanya: tanggal berangkat, hotel, maskapai, dan harga, supaya Anda bisa membandingkan dengan tenang.</p>
        <p>Semua komunikasi dan pembayaran dilakukan lewat WhatsApp, sehingga Anda bisa bertanya langsung dan mendapat jawaban dari tim kami.</p>
        {s.ppiu_number && <p><strong>Izin PPIU:</strong> {s.ppiu_number}</p>}
        <p><Link className="btn btn-light-solid" to="/paket">Lihat paket umrah</Link></p>
      </div>
    </div>
  )
}
