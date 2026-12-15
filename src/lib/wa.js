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
  return [
    'Assalamualaikum Kak, saya mau memesan paket umrah.',
    '',
    `Nama: ${name}`,
    `Nomor telepon: ${phone}`,
    `Jumlah jamaah: ${pax} orang`,
    '',
    `Paket: ${pkg.name}`,
    `Harga: ${rupiah(pkg.price)} per orang`,
    `Perkiraan total: ${rupiah(pkg.price * pax)}`,
    '',
    'Data paket:',
    `- Keberangkatan: ${dateLong(pkg.departure_date)}`,
    `- Durasi: ${pkg.duration_days} hari`,
    `- Berangkat dari: ${pkg.departure_city}`,
    `- Maskapai: ${pkg.airline}`,
    `- Hotel Makkah: ${pkg.hotel_makkah}`,
    `- Hotel Madinah: ${pkg.hotel_madinah}`,
    '',
    'Mohon info ketersediaan kursi dan cara pembayarannya. Terima kasih.'
  ].join('\n')
}

export function productMessage({ product, name, phone, qty }) {
  return [
    'Assalamualaikum Kak, saya mau memesan kurma.',
    '',
    `Nama: ${name}`,
    `Nomor telepon: ${phone}`,
    '',
    `Produk: ${product.name}`,
    `Harga: ${rupiah(product.price_per_kg)} per kg`,
    `Jumlah: ${qty} kg`,
    `Perkiraan total: ${rupiah(product.price_per_kg * qty)}`,
    '',
    'Mohon info ketersediaan stok dan cara pembayarannya. Terima kasih.'
  ].join('\n')
}

export const generalMessage = () => 'Assalamualaikum Kak, saya ingin bertanya tentang paket umrah.'
