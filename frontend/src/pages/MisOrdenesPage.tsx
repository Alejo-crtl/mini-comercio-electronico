import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package } from 'lucide-react'
import { api } from '../lib/api'
import type { EstadoOrden, OrdenResponse } from '../types/api'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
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
      <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
        <div className="mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Mis Órdenes</h1>
            <p className="text-xs sm:text-sm text-slate-500">Historial cronológico con precios congelados y seguimiento de estado.</p>
          </div>
          <select
            value={estado}
            onChange={(e) => setEstado(e.target.value as EstadoOrden | '')}
            className="w-full sm:w-auto rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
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
          <Card className="p-8 sm:p-10 text-center flex flex-col items-center gap-3">
            <Package className="h-10 w-10 text-slate-300" />
            <h2 className="text-base sm:text-lg font-bold">Aún no tienes órdenes registradas</h2>
            <Link to="/"><Button variant="primary">Ir al catálogo</Button></Link>
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {ordenes.map((o) => (
              <Card key={o.idOrden} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-3">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-3 min-w-0">
                    <span className="font-extrabold text-sm sm:text-base text-slate-900 break-all">{o.codigoOrden}</span>
                    <span className="text-xs text-slate-500">{new Date(o.fechaOrden).toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <Badge variant={ESTADO_BADGE[o.estadoActual]}>{o.estadoActual}</Badge>
                    <span className="font-extrabold text-slate-900">${o.total.toFixed(2)}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mb-2.5 break-words">Entrega: <strong className="text-slate-700">{o.direccionEntrega}</strong></p>
                <div className="flex flex-col gap-1.5 text-xs text-slate-700">
                  {o.items.map((it) => (
                    <div key={it.idItemOrden} className="flex items-start justify-between gap-3">
                      <span className="min-w-0 break-words">{it.cantidad}× {it.nombreProducto} (${it.precioUnitario.toFixed(2)} c/u)</span>
                      <strong className="shrink-0 text-slate-900">${it.subtotal.toFixed(2)}</strong>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
