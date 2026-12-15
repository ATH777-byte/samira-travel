import { rupiah, dateLong } from './format.js'

// 0812... / 812... / +62812... -> 62812...
export function normalizePhone(p) {
  let d = String(p || '').replace(/\D/g, '')
  if (d.startsWith('0')) d = '62' + d.slice(1)
  else if (d.startsWith('8')) d = '62' + d
  return d
}

export const waLink = (number, text) => `https://wa.me/${normalizePhone(number)}?text=${encodeURIComponent(text)}`

export function packageMessage({ pkg, name, phone, pax }) {
  const label = String(pkg.name).replace(/^paket\s+/i, '')
  return [
    `Assalamualaikum kak, saya ${name} mau memesan paket ${label}.`,
    '',
    'Biodata pemesan:',
    `- Nama: ${name}`,
    `- Nomor telepon: ${phone}`,
    `- Jumlah jamaah: ${pax} orang`,
    '',
    `Biodata paket ${label}:`,
    `- Harga: ${rupiah(pkg.price)} per orang`,
    `- Perkiraan total: ${rupiah(pkg.price * pax)}`,
    `- Keberangkatan: ${dateLong(pkg.departure_date)}`,
    `- Durasi: ${pkg.duration_days} hari`,
    `- Berangkat dari: ${pkg.departure_city}`,
    `- Maskapai: ${pkg.airline}`,
    `- Hotel Makkah: ${pkg.hotel_makkah}`,
    `- Hotel Madinah: ${pkg.hotel_madinah}`,
    '',
    'Mohon info ketersediaan kursi dan cara pembayarannya. Terima kasih kak.'
  ].join('\n')
}

export const generalMessage = () => 'Assalamualaikum kak, saya ingin bertanya tentang paket umrah.'

// 628123456789 -> +62 812-3456-789
export function displayPhone(p) {
  const d = normalizePhone(p)
  return d ? `+${d.slice(0, 2)} ${d.slice(2, 5)}-${d.slice(5, 9)}-${d.slice(9)}`.replace(/-$/, '') : ''
}
