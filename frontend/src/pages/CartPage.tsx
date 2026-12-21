import { Link, useNavigate } from 'react-router-dom'
import { Trash2, ShoppingBag, ArrowRight, AlertTriangle } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { Badge, Button, Card } from '../components/ui/Primitives'

export function CartPage() {
  const { user, carrito, updateCartItem, removeCartItem, clearCart } = useStore()
  const navigate = useNavigate()

  const handleCheckout = () => {
    if (!user) {
      navigate('/login?redirect=/checkout')
      return
    }
    navigate('/checkout')
  }

  return (
    <div className="min-h-screen bg-slate-50 w-full overflow-x-hidden">
      <Navbar />
      <main className="mx-auto max-w-6xl px-3 sm:px-6 py-5 sm:py-8">
        {/* Stepper responsivo */}
        <div className="mb-5 sm:mb-8 flex items-center justify-center gap-1.5 sm:gap-3 text-[11px] sm:text-sm">
          <span className="font-bold text-blue-600 flex items-center gap-1"><Badge variant="blue">1</Badge> Carrito</span>
          <span className="h-0.5 w-4 sm:w-10 bg-slate-300" />
          <span className="text-slate-500 flex items-center gap-1"><Badge variant="slate">2</Badge> Envío</span>
          <span className="h-0.5 w-4 sm:w-10 bg-slate-300" />
          <span className="text-slate-500 flex items-center gap-1"><Badge variant="slate">3</Badge> Orden</span>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Tu Carrito de Compras</h1>
            <p className="text-xs sm:text-sm text-slate-500">{carrito.totalUnidades} unidad(es) seleccionada(s)</p>
          </div>
          {carrito.items.length > 0 && (
            <Button variant="destructive" size="sm" onClick={clearCart}>
              <Trash2 className="h-4 w-4" /> Vaciar
            </Button>
          )}
        </div>

        {carrito.items.length === 0 ? (
          <Card className="p-8 sm:p-12 text-center flex flex-col items-center gap-3">
            <ShoppingBag className="h-12 w-12 text-slate-300" />
            <h2 className="text-base sm:text-lg font-bold text-slate-900">Tu carrito está vacío</h2>
            <p className="text-xs sm:text-sm text-slate-500">Explora nuestro catálogo y agrega los productos que necesites.</p>
            <Link to="/"><Button variant="primary">Explorar catálogo</Button></Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.6fr_0.9fr] gap-5 sm:gap-6 items-start">
            <div className="flex flex-col gap-3">
              {carrito.items.map((item) => (
                <Card key={item.idItemCarrito} className={`p-3.5 sm:p-4 ${item.alertaStock ? 'border-amber-300 bg-amber-50/40' : ''}`}>
                  {/* Fila superior (Imagen + Info + Eliminar en móvil) */}
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                    <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-lg bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                      {item.imagenUrl ? (
                        <img src={item.imagenUrl} alt={item.nombreProducto} className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-[10px] text-slate-400">{item.sku}</span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <Link to={`/productos/${item.idProducto}`} className="font-bold text-sm sm:text-base text-slate-900 hover:text-blue-600 line-clamp-2">
                        {item.nombreProducto}
                      </Link>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Unitario: <strong>${item.precioUnitario.toFixed(2)}</strong> · Stock: {item.stockDisponible}
                      </p>
                      {item.alertaStock && (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> Máximo disponible: {item.stockDisponible}.
                        </p>
                      )}
                    </div>

                    {/* Controles escritorio */}
                    <div className="hidden sm:inline-flex items-center rounded-lg border border-slate-300 bg-white">
                      <button
                        type="button"
                        disabled={item.cantidad <= 1}
                        onClick={() => updateCartItem(item.idItemCarrito, item.cantidad - 1)}
                        className="px-2.5 py-1 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-3 py-1 text-sm font-bold border-x border-slate-200">{item.cantidad}</span>
                      <button
                        type="button"
                        disabled={item.cantidad >= item.stockDisponible}
                        onClick={() => updateCartItem(item.idItemCarrito, item.cantidad + 1)}
                        className="px-2.5 py-1 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <div className="hidden sm:block w-24 text-right font-extrabold text-slate-900">
                      ${item.subtotal.toFixed(2)}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Eliminar ${item.nombreProducto}`}
                      onClick={() => removeCartItem(item.idItemCarrito)}
                      className="text-red-600 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Fila inferior exclusiva de teléfono (< sm) para que nunca se desalinee */}
                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex sm:hidden items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
                      <button
                        type="button"
                        disabled={item.cantidad <= 1}
                        onClick={() => updateCartItem(item.idItemCarrito, item.cantidad - 1)}
                        className="px-3 py-1.5 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-3.5 py-1.5 text-xs font-bold border-x border-slate-200">{item.cantidad}</span>
                      <button
                        type="button"
                        disabled={item.cantidad >= item.stockDisponible}
                        onClick={() => updateCartItem(item.idItemCarrito, item.cantidad + 1)}
                        className="px-3 py-1.5 font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-base font-extrabold text-slate-900">${item.subtotal.toFixed(2)}</div>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="p-5 sm:p-6 flex flex-col gap-4">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Resumen de compra</h2>
              <div className="flex flex-col gap-2 text-sm border-b border-slate-200 pb-4">
                <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><strong>${carrito.subtotal.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">Impuestos (16%)</span><strong>${carrito.impuestos.toFixed(2)}</strong></div>
                <div className="flex justify-between"><span className="text-slate-500">Envío estándar</span><strong className="text-emerald-600">Gratis</strong></div>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-slate-900">Total estimado</span>
                <span className="text-xl sm:text-2xl font-extrabold text-slate-900">${carrito.total.toFixed(2)}</span>
              </div>
              <Button variant="primary" size="lg" disabled={!carrito.listoParaCheckout} onClick={handleCheckout} className="w-full">
                Proceder al checkout <ArrowRight className="h-4 w-4" />
              </Button>
              <Link to="/"><Button variant="outline" className="w-full">← Seguir comprando</Button></Link>
            </Card>
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
