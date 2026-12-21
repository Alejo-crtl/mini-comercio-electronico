import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'
import { api } from '../lib/api'
import type { EstadoOrden, OrdenResponse } from '../types/api'
import { Navbar } from '../components/Navbar'
import { Badge, Button, Card } from '../components/ui/Primitives'

const ESTADO_BADGE: Record<EstadoOrden, 'amber' | 'blue' | 'slate' | 'green' | 'red'> = {
  PENDIENTE: 'amber',
  CONFIRMADA: 'blue',
  ENVIADA: 'slate',
  ENTREGADA: 'green',
  CANCELADA: 'red',
}

export function MisOrdenesPage() {
  const [ordenes, setOrdenes] = useState<OrdenResponse[]>([])
  const [estado, setEstado] = useState<EstadoOrden | ''>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.getMisOrdenes(estado || undefined)
      .then((res) => setOrdenes(res.content))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [estado])

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Mis Órdenes</h1>
            <p className="text-sm text-slate-500">Historial cronológico con precios congelados y seguimiento de estado.</p>
          </div>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value as EstadoOrden | '')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="">Todos los estados</option>
            <option value="PENDIENTE">Pendiente</option>
            <option value="CONFIRMADA">Confirmada</option>
            <option value="ENVIADA">Enviada</option>
            <option value="ENTREGADA">Entregada</option>
            <option value="CANCELADA">Cancelada</option>
          </select>
        </div>

        {loading ? (
          <Card className="h-48 animate-pulse bg-slate-100" />
        ) : ordenes.length === 0 ? (
          <Card className="p-10 text-center flex flex-col items-center gap-3">
            <Package className="h-10 w-10 text-slate-300" />
            <h2 className="text-lg font-bold">Aún no tienes órdenes registradas</h2>
            <Link to="/"><Button variant="primary">Ir al catálogo</Button></Link>
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {ordenes.map((o) => (
              <Card key={o.idOrden} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-3">
                  <div>
                    <span className="font-extrabold text-slate-900">{o.codigoOrden}</span>
                    <span className="ml-3 text-xs text-slate-500">{new Date(o.fechaOrden).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={ESTADO_BADGE[o.estadoActual]}>{o.estadoActual}</Badge>
                    <span className="font-extrabold text-slate-900">${o.total.toFixed(2)}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mb-2">Entrega: <strong>{o.direccionEntrega}</strong></p>
                <div className="flex flex-col gap-1 text-xs text-slate-700">
                  {o.items.map((it) => (
                    <div key={it.idItemOrden} className="flex justify-between">
                      <span>{it.cantidad}× {it.nombreProducto} (${it.precioUnitario.toFixed(2)} c/u)</span>
                      <strong>${it.subtotal.toFixed(2)}</strong>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
