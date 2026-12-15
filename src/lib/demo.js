// Data contoh untuk mode demo (dipakai saat Supabase belum diisi). Tersimpan di browser.
const KEY = 'umroh_demo_v1'
const iso = n => {
  const d = new Date()
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}
const id = () => (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2))

const FAC = [
  'Tiket pesawat pulang-pergi',
  'Visa umrah',
  'Hotel sesuai paket',
  'Makan tiga kali sehari',
  'Bus ber-AC selama di Arab Saudi',
  'Pembimbing ibadah dari Indonesia',
  'Perlengkapan umrah',
  'Air zamzam 5 liter'
]

function seed() {
  const now = new Date().toISOString()
  return {
    settings: {
      id: 1,
      brand_name: 'Travel Umroh',
      tagline: 'Penyelenggara perjalanan ibadah umrah',
      whatsapp: '6281234567890',
      address: '',
      email: '',
      instagram: '',
      ppiu_number: '',
      hours: 'Senin sampai Sabtu, 08.00 sampai 17.00 WIB'
    },
    packages: ((mk) => [
      mk('majol', 'Paket Majol', 'Paket terlengkap dengan hotel paling dekat ke masjid.', 45900000, 12, 45, 'Hotel bintang 5, sekitar 100 m dari Masjidil Haram', 'Hotel bintang 5, sekitar 80 m dari Masjid Nabawi', 30, 11),
      mk('sukari', 'Paket Sukari', 'Seimbang: hotel nyaman dan harga bersahabat.', 37900000, 10, 60, 'Hotel bintang 4, sekitar 250 m dari Masjidil Haram', 'Hotel bintang 4, sekitar 150 m dari Masjid Nabawi', 40, 17),
      mk('safawi', 'Paket Safawi', 'Jadwal padat ibadah dengan hotel dekat masjid.', 33500000, 9, 75, 'Hotel bintang 4, sekitar 400 m dari Masjidil Haram', 'Hotel bintang 4, sekitar 250 m dari Masjid Nabawi', 45, 4),
      mk('safara', 'Paket Safara', 'Pilihan hemat untuk berangkat dengan tenang.', 29900000, 9, 90, 'Hotel bintang 3, sekitar 600 m dari Masjidil Haram', 'Hotel bintang 3, sekitar 350 m dari Masjid Nabawi', 50, 33)
    ])((slug, name, tagline, price, days, off, hm, hd, quota, left) => ({
      id: id(), slug, name, tagline, price, duration_days: days, departure_date: iso(off), departure_city: 'Jakarta',
      airline: 'Contoh maskapai', hotel_makkah: hm, hotel_madinah: hd, quota, seats_left: left, facilities: FAC,
      itinerary: ['Hari 1: Berangkat dari Jakarta ke Madinah.', 'Hari 2 sampai 4: Ibadah dan ziarah di Madinah.', 'Hari 5: Ke Makkah, miqat, lalu umrah.', `Hari 6 sampai ${days - 1}: Ibadah dan ziarah di Makkah.`, `Hari ${days}: Tawaf wada dan pulang.`],
      image_url: '', is_featured: true, is_active: true, created_at: now
    })),
    products: [
      { id: id(), slug: 'kurma-majol', name: 'Kurma Majol', variety: 'Medjool',
        description: 'Buahnya besar dengan daging tebal dan lembut, manis seperti karamel.',
        price_per_kg: 295000, stock_kg: 120, image_url: '', sort_order: 1, is_active: true },
      { id: id(), slug: 'kurma-sukari', name: 'Kurma Sukari', variety: 'Sukari',
        description: 'Lembut dan sedikit renyah, manisnya ringan. Cocok untuk dimakan sehari-hari.',
        price_per_kg: 185000, stock_kg: 200, image_url: '', sort_order: 2, is_active: true },
      { id: id(), slug: 'kurma-safari', name: 'Kurma Safari', variety: 'Safari',
        description: 'Cokelat gelap, agak kenyal, dan manisnya tidak berlebihan. Enak untuk berbuka.',
        price_per_kg: 120000, stock_kg: 150, image_url: '', sort_order: 3, is_active: true },
      { id: id(), slug: 'kurma-safawa', name: 'Kurma Safawa', variety: 'Safawi',
        description: 'Hitam pekat dengan tekstur padat dan rasa manis yang dalam. Dikenal dari Madinah.',
        price_per_kg: 140000, stock_kg: 90, image_url: '', sort_order: 4, is_active: true }
    ],
    inquiries: []
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* abaikan */ }
  const s = seed()
  localStorage.setItem(KEY, JSON.stringify(s))
  return s
}
const save = db => localStorage.setItem(KEY, JSON.stringify(db))

const upsert = (list, row) => {
  if (row.id) return list.map(x => (x.id === row.id ? { ...x, ...row } : x))
  return [...list, { ...row, id: id(), created_at: new Date().toISOString() }]
}

export const demoApi = {
  mode: 'demo',
  async getSettings() { return load().settings },
  async saveSettings(s) { const db = load(); db.settings = { ...db.settings, ...s, id: 1 }; save(db); return db.settings },

  async listPackages({ activeOnly } = {}) {
    const rows = load().packages
    return (activeOnly ? rows.filter(p => p.is_active) : rows).slice().sort((a, b) => a.departure_date.localeCompare(b.departure_date))
  },
  async getPackage(slug) { return load().packages.find(p => p.slug === slug && p.is_active) || null },
  async savePackage(p) { const db = load(); db.packages = upsert(db.packages, p); save(db) },
  async deletePackage(pid) { const db = load(); db.packages = db.packages.filter(x => x.id !== pid); save(db) },

  async listProducts({ activeOnly } = {}) {
    const rows = load().products
    return (activeOnly ? rows.filter(p => p.is_active) : rows).slice().sort((a, b) => a.sort_order - b.sort_order)
  },
  async saveProduct(p) { const db = load(); db.products = upsert(db.products, p); save(db) },
  async deleteProduct(pid) { const db = load(); db.products = db.products.filter(x => x.id !== pid); save(db) },

  async createInquiry(i) { const db = load(); db.inquiries = upsert(db.inquiries, { status: 'baru', notes: '', ...i }); save(db) },
  async listInquiries() { return load().inquiries.slice().sort((a, b) => b.created_at.localeCompare(a.created_at)) },
  async updateInquiry(iid, patch) { const db = load(); db.inquiries = db.inquiries.map(x => (x.id === iid ? { ...x, ...patch } : x)); save(db) },
  async deleteInquiry(iid) { const db = load(); db.inquiries = db.inquiries.filter(x => x.id !== iid); save(db) },

  auth: {
    async getUser() { return JSON.parse(localStorage.getItem('umroh_demo_user') || 'null') },
    async signIn(email, password) {
      // Kata sandi tidak disimpan di kode: hanya hash (SHA-256) dari "email|sandi|garam".
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${String(email).trim().toLowerCase()}|${password}|umroh-demo`))
      const hex = [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')
      if (hex === '4772241493d57ed8ddbe3bca500644acd12e30ffe8401873e6f8f3e0b3c0c9ba') {
        const u = { email }
        localStorage.setItem('umroh_demo_user', JSON.stringify(u))
        return u
      }
      throw new Error('Email atau kata sandi salah.')
    },
    async signOut() { localStorage.removeItem('umroh_demo_user') }
  }
}
