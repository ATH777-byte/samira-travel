export const rupiah = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID')

const parse = d => new Date(String(d).slice(0, 10) + 'T00:00:00')

export const dateLong = d => (d ? parse(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-')

export const dateTime = d => (d ? new Date(d).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-')

export const dateParts = d => {
  const x = parse(d)
  return { day: x.getDate(), month: x.toLocaleDateString('id-ID', { month: 'long' }), year: x.getFullYear() }
}

export const daysUntil = d => Math.round((parse(d) - new Date(new Date().toDateString())) / 86400000)

export const slugify = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const toLines = v => (Array.isArray(v) ? v : String(v || '').split('\n').map(s => s.trim()).filter(Boolean))

export const STATUS = [
  { value: 'baru', label: 'Baru masuk' },
  { value: 'dihubungi', label: 'Sudah dihubungi' },
  { value: 'dp', label: 'Sudah DP' },
  { value: 'lunas', label: 'Lunas' },
  { value: 'berangkat', label: 'Sudah berangkat' },
  { value: 'batal', label: 'Batal' }
]
export const statusLabel = v => STATUS.find(s => s.value === v)?.label || v
