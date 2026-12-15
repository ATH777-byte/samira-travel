import { useMemo, useState } from 'react'
import { api } from '../lib/api.js'
import { useAsync } from '../lib/hooks.jsx'
import { Empty, ErrorBox, Loading } from '../components/Bits.jsx'
import OrderModal from '../components/OrderModal.jsx'
import PackageTicket from '../components/PackageTicket.jsx'

const monthKey = d => d.slice(0, 7)
const monthLabel = k => new Date(k + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

export default function Packages() {
  const { data, loading, error, reload } = useAsync(() => api.listPackages({ activeOnly: true }), [])
  const [month, setMonth] = useState('')
  const [sort, setSort] = useState('date')
  const [order, setOrder] = useState(null)

  const today = new Date().toISOString().slice(0, 10)
  const all = useMemo(() => (data || []).filter(p => p.departure_date >= today), [data, today])
  const months = useMemo(() => [...new Set(all.map(p => monthKey(p.departure_date)))].sort(), [all])
  const rows = useMemo(() => {
    const r = month ? all.filter(p => monthKey(p.departure_date) === month) : all.slice()
    if (sort === 'price') r.sort((a, b) => a.price - b.price)
    else r.sort((a, b) => a.departure_date.localeCompare(b.departure_date))
    return r
  }, [all, month, sort])

  return (
    <div className="page">
      <div className="wrap">
        <h1>Paket umrah</h1>
        <p className="lead">Semua paket yang masih akan berangkat. Harga per orang, dalam rupiah.</p>

        <div className="filters">
          <label>
            Bulan berangkat
            <select value={month} onChange={e => setMonth(e.target.value)}>
              <option value="">Semua bulan</option>
              {months.map(m => <option key={m} value={m}>{monthLabel(m)}</option>)}
            </select>
          </label>
          <label>
            Urutkan
            <select value={sort} onChange={e => setSort(e.target.value)}>
              <option value="date">Tanggal berangkat terdekat</option>
              <option value="price">Harga termurah</option>
            </select>
          </label>
        </div>

        {loading && <Loading />}
        {error && <ErrorBox error={error} retry={reload} />}
        {!loading && !error && rows.length === 0 && (
          <Empty title="Belum ada paket pada pilihan ini">Coba pilih bulan lain, atau tanyakan jadwal terbaru lewat WhatsApp.</Empty>
        )}
        <div className="ticket-list">
          {rows.map(p => <PackageTicket key={p.id} pkg={p} onOrder={x => setOrder({ kind: 'package', item: x })} />)}
        </div>
      </div>
      {order && <OrderModal kind={order.kind} item={order.item} onClose={() => setOrder(null)} />}
    </div>
  )
}
