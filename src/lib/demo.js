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
    packages: [
      {
        id: id(), slug: 'umrah-reguler-9-hari', name: 'Umrah Reguler 9 Hari',
        tagline: 'Jadwal padat ibadah dengan hotel dekat masjid.',
        price: 31500000, duration_days: 9, departure_date: iso(48), departure_city: 'Jakarta',
        airline: 'Saudia', hotel_makkah: 'Hotel bintang 4, sekitar 300 m dari Masjidil Haram',
        hotel_madinah: 'Hotel bintang 4, sekitar 200 m dari Masjid Nabawi', quota: 45, seats_left: 18,
        facilities: FAC,
        itinerary: [
          'Hari 1: Berkumpul di bandara, penerbangan ke Madinah.',
          'Hari 2 sampai 4: Ibadah di Masjid Nabawi dan ziarah kota Madinah.',
          'Hari 5: Perjalanan ke Makkah, miqat, lalu umrah.',
          'Hari 6 sampai 8: Ibadah mandiri dan ziarah kota Makkah.',
          'Hari 9: Tawaf wada, penerbangan pulang.'
        ],
        image_url: '', is_featured: true, is_active: true, created_at: now
      },
      {
        id: id(), slug: 'umrah-plus-thaif-10-hari', name: 'Umrah Plus Thaif 10 Hari',
        tagline: 'Satu hari tambahan untuk ziarah ke Thaif.',
        price: 36900000, duration_days: 10, departure_date: iso(83), departure_city: 'Jakarta',
        airline: 'Garuda Indonesia', hotel_makkah: 'Hotel bintang 4, sekitar 250 m dari Masjidil Haram',
        hotel_madinah: 'Hotel bintang 4, sekitar 150 m dari Masjid Nabawi', quota: 40, seats_left: 9,
        facilities: [...FAC, 'Ziarah Thaif'],
        itinerary: [
          'Hari 1: Penerbangan ke Madinah.',
          'Hari 2 sampai 4: Ibadah dan ziarah di Madinah.',
          'Hari 5: Ke Makkah, umrah.',
          'Hari 6: Ziarah Thaif.',
          'Hari 7 sampai 9: Ibadah di Makkah.',
          'Hari 10: Tawaf wada dan pulang.'
        ],
        image_url: '', is_featured: true, is_active: true, created_at: now
      },
      {
        id: id(), slug: 'umrah-keluarga-12-hari', name: 'Umrah Keluarga 12 Hari',
        tagline: 'Ritme lebih santai untuk orang tua dan anak.',
        price: 42500000, duration_days: 12, departure_date: iso(125), departure_city: 'Surabaya',
        airline: 'Saudia', hotel_makkah: 'Hotel bintang 5, sekitar 150 m dari Masjidil Haram',
        hotel_madinah: 'Hotel bintang 5, sekitar 100 m dari Masjid Nabawi', quota: 30, seats_left: 21,
        facilities: [...FAC, 'Kursi roda untuk jamaah yang membutuhkan'],
        itinerary: [
          'Hari 1: Berkumpul di bandara Surabaya, penerbangan ke Jeddah.',
          'Hari 2: Ke Makkah, umrah pertama.',
          'Hari 3 sampai 6: Ibadah dan istirahat di Makkah.',
          'Hari 7: Ke Madinah dengan kereta cepat.',
          'Hari 8 sampai 11: Ibadah dan ziarah di Madinah.',
          'Hari 12: Penerbangan pulang.'
        ],
        image_url: '', is_featured: true, is_active: true, created_at: now
      },
      {
        id: id(), slug: 'umrah-ramadhan-15-hari', name: 'Umrah Ramadhan 15 Hari',
        tagline: 'Menjalani sebagian Ramadhan di dua kota suci.',
        price: 58000000, duration_days: 15, departure_date: iso(58), departure_city: 'Jakarta',
        airline: 'Garuda Indonesia', hotel_makkah: 'Hotel bintang 5, sekitar 100 m dari Masjidil Haram',
        hotel_madinah: 'Hotel bintang 5, sekitar 100 m dari Masjid Nabawi', quota: 35, seats_left: 4,
        facilities: [...FAC, 'Paket berbuka dan sahur'],
        itinerary: [
          'Hari 1: Penerbangan ke Madinah.',
          'Hari 2 sampai 6: Ibadah di Masjid Nabawi.',
          'Hari 7: Ke Makkah, umrah.',
          'Hari 8 sampai 14: Ibadah dan tarawih di Makkah.',
          'Hari 15: Tawaf wada dan pulang.'
        ],
        image_url: '', is_featured: false, is_active: true, created_at: now
      }
    ],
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
      if (email === 'admin@demo.id' && password === 'demo1234') {
        const u = { email }
        localStorage.setItem('umroh_demo_user', JSON.stringify(u))
        return u
      }
      throw new Error('Email atau kata sandi salah.')
    },
    async signOut() { localStorage.removeItem('umroh_demo_user') }
  }
}
