import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, MapPin } from 'lucide-react'
import { api } from '../lib/api'
import { checkoutManualDirSchema } from '../lib/schemas'
import { useStore } from '../context/StoreContext'
import type { DireccionResponse, OrdenResponse } from '../types/api'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { Badge, Button, Card } from '../components/ui/Primitives'

export function CheckoutPage() {
  const { user, carrito, refreshCarrito, notify } = useStore()
  const navigate = useNavigate()
  const [direcciones, setDirecciones] = useState<DireccionResponse[]>([])
  const [selectedDir, setSelectedDir] = useState<number | undefined>(undefined)
  const [manualDir, setManualDir] = useState('')
  const [usarManual, setUsarManual] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [ordenConfirmada, setOrdenConfirmada] = useState<OrdenResponse | null>(null)

  useEffect(() => {
    if (!user) {
      navigate('/login?redirect=/checkout')
      return
    }
    api.getDirecciones().then((dirs) => {
      setDirecciones(dirs)
      if (dirs.length > 0) setSelectedDir(dirs[0].idDireccion)
      else setUsarManual(true)
    }).catch(() => setUsarManual(true))
  }, [user, navigate])

  const handleConfirm = async () => {
    setError(null)
    if (usarManual) {
      const parsed = checkoutManualDirSchema.safeParse({ direccionEntregaManual: manualDir })
      if (!parsed.success) {
        setError(parsed.error.issues[0].message)
        return
      }
    }
    setSubmitting(true)
    try {
      const orden = await api.checkout(
        usarManual ? { direccionEntregaManual: manualDir } : { idDireccion: selectedDir }
      )
      setOrdenConfirmada(orden)
      await refreshCarrito()
      notify(`Orden ${orden.codigoOrden} confirmada exitosamente.`)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'No se pudo confirmar la orden.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 w-full overflow-x-hidden">
      <Navbar />
      <main className="mx-auto max-w-5xl px-3 sm:px-6 py-5 sm:py-8">
        {ordenConfirmada ? (
          <Card className="p-5 sm:p-8 border-emerald-200 bg-emerald-50/40 max-w-2xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="h-9 w-9 sm:h-10 sm:w-10 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-[11px] font-bold uppercase text-emerald-700">Comprobante generado</p>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Orden #{ordenConfirmada.codigoOrden}</h1>
                </div>
              </div>
              <Badge variant="amber">{ordenConfirmada.estadoActual}</Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mb-4">
              Dirección de entrega registrada: <strong>{ordenConfirmada.direccionEntrega}</strong>
            </p>
            <div className="rounded-lg bg-white border border-emerald-200 p-3.5 mb-5 grid grid-cols-2 sm:flex sm:justify-between gap-2 text-xs font-semibold">
              <span className="text-emerald-700">● Pendiente</span>
              <span className="text-slate-400">○ Confirmada</span>
              <span className="text-slate-400">○ Enviada</span>
              <span className="text-slate-400">○ Entregada</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 border-t border-emerald-200 pt-3 mb-5">
              <span className="text-sm">Total congelado</span>
              <span className="text-lg sm:text-xl">${ordenConfirmada.total.toFixed(2)}</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
              <Link to="/mis-ordenes" className="flex-1"><Button variant="primary" className="w-full">Ver mis órdenes</Button></Link>
              <Link to="/" className="flex-1"><Button variant="outline" className="w-full">Volver a la tienda</Button></Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_0.9fr] gap-5 sm:gap-6 items-start">
            <Card className="p-4 sm:p-6 flex flex-col gap-4 sm:gap-5">
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <MapPin className="h-5 w-5 text-blue-600 shrink-0" /> Dirección de envío
              </h1>

              {direcciones.length > 0 && (
                <div className="flex flex-col gap-2">
                  {direcciones.map((d) => (
                    <label
                      key={d.idDireccion}
                      className={`rounded-xl border p-3.5 cursor-pointer flex items-start justify-between gap-2 ${
                        !usarManual && selectedDir === d.idDireccion ? 'border-blue-600 bg-blue-50/50' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex gap-3 min-w-0">
                        <input
                          type="radio"
                          name="dir"
                          checked={!usarManual && selectedDir === d.idDireccion}
                          onChange={() => { setUsarManual(false); setSelectedDir(d.idDireccion) }}
                          className="mt-1 accent-blue-600 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-900">{d.etiqueta}</div>
                          <div className="text-xs text-slate-600 break-words">{d.direccionLinea}, {d.ciudad} ({d.codigoPostal})</div>
                        </div>
                      </div>
                      {d.esPrincipal && <Badge variant="blue" className="shrink-0">Principal</Badge>}
                    </label>
                  ))}
                  <button
                    type="button"
                    onClick={() => setUsarManual(!usarManual)}
                    className="text-xs font-semibold text-blue-600 text-left hover:underline cursor-pointer mt-1"
                  >
                    {usarManual ? 'Usar una dirección guardada' : '+ Ingresar otra dirección para esta orden'}
                  </button>
                </div>
              )}

              {usarManual && (
                <div>
                  <label className="text-xs font-semibold text-slate-700">Dirección completa de entrega *</label>
                  <input
                    type="text"
                    value={manualDir}
                    onChange={(e) => setManualDir(e.target.value)}
                    placeholder="Ej. Av. Reforma 245, Piso 4, Ciudad de México"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              )}

              {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">{error}</div>}
            </Card>

            <Card className="p-4 sm:p-6 flex flex-col gap-4">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Resumen definitivo</h2>
              <div className="flex flex-col gap-2 text-sm border-b border-slate-200 pb-3">
                {carrito.items.map((it) => (
                  <div key={it.idItemCarrito} className="flex justify-between gap-2">
                    <span className="text-slate-600 truncate">{it.cantidad}× {it.nombreProducto}</span>
                    <strong className="shrink-0">${it.subtotal.toFixed(2)}</strong>
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-1.5 text-sm border-b border-slate-200 pb-3">
                <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><strong>${carrito.subtotal.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">Impuestos (16%)</span><strong>${carrito.impuestos.toFixed(2)}</strong></div>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="font-bold">Total a pagar</span>
                <span className="text-xl sm:text-2xl font-extrabold">${carrito.total.toFixed(2)}</span>
              </div>
              <Button variant="primary" size="lg" disabled={submitting || carrito.items.length === 0} onClick={handleConfirm} className="w-full">
                {submitting ? 'Confirmando orden...' : '✓ Confirmar orden ahora'}
              </Button>
              <p className="text-[11px] text-slate-500 text-center leading-relaxed">
                Al confirmar aceptas nuestros{' '}
                <Link to="/terminos" className="font-semibold text-blue-600 hover:underline">Términos y Condiciones</Link>{' '}
                y{' '}
                <Link to="/devoluciones" className="font-semibold text-blue-600 hover:underline">Política de Devoluciones</Link>.
              </p>
            </Card>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
