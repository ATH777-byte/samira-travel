import { useState } from 'react'
import { api } from '../lib/api.js'
import { useAsync } from '../lib/hooks.jsx'
import { rupiah } from '../lib/format.js'
import { DateFruit, Empty, ErrorBox, Loading, WaIcon } from '../components/Bits.jsx'
import OrderModal from '../components/OrderModal.jsx'

export default function Kurma() {
  const { data, loading, error, reload } = useAsync(() => api.listProducts({ activeOnly: true }), [])
  const [order, setOrder] = useState(null)
  return (
    <div className="page kurma">
      <div className="wrap">
        <h1>Oleh-oleh kurma</h1>
        <p className="lead">Harga per kilogram. Jumlah dan pembayaran dikonfirmasi lewat WhatsApp.</p>
        {loading && <Loading />}
        {error && <ErrorBox error={error} retry={reload} />}
        {!loading && !error && (data || []).length === 0 && <Empty title="Belum ada kurma yang dijual">Tanyakan ketersediaan lewat WhatsApp.</Empty>}
        <ul className="kurma-list is-page">
          {(data || []).map(p => {
            const out = p.stock_kg <= 0
            return (
              <li key={p.id}>
                {p.image_url ? <img src={p.image_url} alt={p.name} width="64" height="64" /> : <DateFruit variety={p.variety} />}
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.description}</p>
                  <p className={'stock' + (out ? ' is-out' : '')}>{out ? 'Stok habis' : `Stok ${p.stock_kg} kg`}</p>
                </div>
                <div className="kurma-buy">
                  <strong>{rupiah(p.price_per_kg)}<small> per kg</small></strong>
                  <button className="btn btn-wa" disabled={out} onClick={() => setOrder(p)}><WaIcon /> Pesan</button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      {order && <OrderModal kind="product" item={order} onClose={() => setOrder(null)} />}
    </div>
  )
}
