import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ShoppingCart, ShieldCheck, Truck, Lock } from 'lucide-react'
import { api } from '../lib/api'
import { useStore } from '../context/StoreContext'
import type { ProductoResponse } from '../types/api'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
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
    <div className="min-h-screen bg-slate-50 w-full overflow-x-hidden">
      <Navbar />
      <main className="mx-auto max-w-6xl px-3 sm:px-6 py-4 sm:py-6">
        {loading ? (
          <Card className="h-80 sm:h-96 animate-pulse bg-slate-100" />
        ) : error || !producto ? (
          <Card className="p-8 sm:p-10 text-center">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">{error ?? 'Producto no encontrado'}</h1>
            <Link to="/" className="mt-4 inline-block">
              <Button variant="outline"><ArrowLeft className="h-4 w-4" /> Volver al catálogo</Button>
            </Link>
          </Card>
        ) : (
          <>
            <nav className="mb-3 sm:mb-5 text-xs text-slate-500 truncate">
              <Link to="/" className="hover:text-blue-600">Catálogo</Link> &nbsp;›&nbsp;
              <span className="text-blue-600 font-semibold">{producto.categoriaNombre}</span> &nbsp;›&nbsp;
              <strong className="text-slate-900">{producto.nombre}</strong>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-8 items-start">
              <Card className="overflow-hidden bg-slate-100 aspect-[4/3] sm:aspect-square flex items-center justify-center relative">
                <Badge variant="dark" className="absolute top-3 left-3 sm:top-4 sm:left-4">SKU: {producto.sku}</Badge>
                {producto.imagenUrl ? (
                  <img src={producto.imagenUrl} alt={producto.nombre} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-sm text-slate-400">Sin imagen</span>
                )}
              </Card>

              <div className="flex flex-col gap-4 sm:gap-5">
                <Card className="p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant="blue">{producto.categoriaNombre}</Badge>
                    <Badge variant={producto.stock === 0 ? 'red' : producto.stock <= 5 ? 'amber' : 'green'}>
                      {producto.stock === 0 ? 'Agotado' : `${producto.stock} unidades disponibles`}
                    </Badge>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">{producto.nombre}</h1>
                  <div className="flex flex-wrap items-baseline gap-2 sm:gap-3">
                    <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">${producto.precio.toFixed(2)}</span>
                    <span className="text-xs font-semibold text-emerald-600">IVA incluido · Envío gratis</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{producto.descripcion || 'Sin descripción adicional.'}</p>

                  {/* Selector de cantidad + Botón Agregar responsivos */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
                    <div className="flex items-center justify-between sm:justify-center rounded-lg border border-slate-300 bg-white">
                      <button
                        type="button"
                        disabled={cantidad <= 1 || producto.stock === 0}
                        onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                        className="px-4 py-2.5 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-4 py-2.5 text-sm font-bold border-x border-slate-200 flex-1 sm:flex-none text-center">{cantidad}</span>
                      <button
                        type="button"
                        disabled={cantidad >= producto.stock || producto.stock === 0}
                        onClick={() => setCantidad((c) => Math.min(producto.stock, c + 1))}
                        className="px-4 py-2.5 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <Button
                      variant="primary"
                      size="lg"
                      disabled={producto.stock === 0}
                      onClick={() => addToCart(producto, cantidad)}
                      className="flex-1 w-full"
                    >
                      <ShoppingCart className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {producto.stock === 0 ? 'Agotado' : `Agregar al carrito — $${(producto.precio * cantidad).toFixed(2)}`}
                      </span>
                    </Button>
                  </div>

                  <Link to="/">
                    <Button variant="outline" className="w-full">
                      <ArrowLeft className="h-4 w-4" /> Volver al catálogo
                    </Button>
                  </Link>

                  <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-[11px] sm:text-xs text-slate-600">
                    <div className="flex items-center gap-1"><Truck className="h-3.5 w-3.5 text-blue-600 shrink-0" /> Envío 48h</div>
                    <div className="flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5 text-blue-600 shrink-0" /> Garantía 24m</div>
                    <div className="flex items-center gap-1"><Lock className="h-3.5 w-3.5 text-blue-600 shrink-0" /> Precio fijo</div>
                  </div>
                </Card>
              </div>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}
