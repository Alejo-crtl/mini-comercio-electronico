import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ShoppingCart, ShieldCheck, Truck, Lock } from 'lucide-react'
import { api } from '../lib/api'
import { useStore } from '../context/StoreContext'
import type { ProductoResponse } from '../types/api'
import { Navbar } from '../components/Navbar'
import { Badge, Button, Card } from '../components/ui/Primitives'

export function ProductDetailPage() {
  const { id } = useParams()
  const { addToCart } = useStore()
  const [producto, setProducto] = useState<ProductoResponse | null>(null)
  const [cantidad, setCantidad] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    api.getProductoDetalle(Number(id))
      .then((p) => {
        setProducto(p)
        setCantidad(1)
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Producto no disponible.'))
      .finally(() => setLoading(false))
  }, [id])

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-6">
        {loading ? (
          <Card className="h-96 animate-pulse bg-slate-100" />
        ) : error || !producto ? (
          <Card className="p-10 text-center">
            <h1 className="text-xl font-bold text-slate-900">{error ?? 'Producto no encontrado'}</h1>
            <Link to="/" className="mt-4 inline-block">
              <Button variant="outline"><ArrowLeft className="h-4 w-4" /> Volver al catálogo</Button>
            </Link>
          </Card>
        ) : (
          <>
            <nav className="mb-5 text-xs text-slate-500">
              <Link to="/" className="hover:text-blue-600">Catálogo</Link> &nbsp;›&nbsp;
              <span className="text-blue-600 font-semibold">{producto.categoriaNombre}</span> &nbsp;›&nbsp;
              <strong className="text-slate-900">{producto.nombre}</strong>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              <Card className="overflow-hidden bg-slate-100 aspect-square flex items-center justify-center relative">
                <Badge variant="dark" className="absolute top-4 left-4">SKU: {producto.sku}</Badge>
                {producto.imagenUrl ? (
                  <img src={producto.imagenUrl} alt={producto.nombre} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-sm text-slate-400">Sin imagen</span>
                )}
              </Card>

              <div className="flex flex-col gap-5">
                <Card className="p-6 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <Badge variant="blue">{producto.categoriaNombre}</Badge>
                    <Badge variant={producto.stock === 0 ? 'red' : producto.stock <= 5 ? 'amber' : 'green'}>
                      {producto.stock === 0 ? 'Agotado' : `${producto.stock} unidades disponibles`}
                    </Badge>
                  </div>
                  <h1 className="text-2xl font-extrabold text-slate-900">{producto.nombre}</h1>
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl font-extrabold text-slate-900">${producto.precio.toFixed(2)}</span>
                    <span className="text-xs font-semibold text-emerald-600">IVA incluido · Envío estándar gratis</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{producto.descripcion || 'Sin descripción adicional.'}</p>

                  {/* Quantity & CTA (fully responsive) */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                    <div className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white self-start sm:self-auto">
                      <button
                        type="button"
                        disabled={cantidad <= 1 || producto.stock === 0}
                        onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                        className="px-3.5 py-2.5 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-4 py-2.5 text-sm font-bold border-x border-slate-200">{cantidad}</span>
                      <button
                        type="button"
                        disabled={cantidad >= producto.stock || producto.stock === 0}
                        onClick={() => setCantidad((c) => Math.min(producto.stock, c + 1))}
                        className="px-3.5 py-2.5 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <Button
                      variant="primary"
                      size="lg"
                      disabled={producto.stock === 0}
                      onClick={() => addToCart(producto, cantidad)}
                      className="flex-1"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      {producto.stock === 0 ? 'Agotado' : `Agregar al carrito — $${(producto.precio * cantidad).toFixed(2)}`}
                    </Button>
                  </div>

                  <Link to="/">
                    <Button variant="outline" className="w-full">
                      <ArrowLeft className="h-4 w-4" /> Volver al catálogo
                    </Button>
                  </Link>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5"><Truck className="h-4 w-4 text-blue-600" /> Envío 48h</div>
                    <div className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-blue-600" /> Garantía 24m</div>
                    <div className="flex items-center gap-1.5"><Lock className="h-4 w-4 text-blue-600" /> Precio congelado</div>
                  </div>
                </Card>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
