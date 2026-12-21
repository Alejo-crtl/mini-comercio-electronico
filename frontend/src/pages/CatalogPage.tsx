import { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ShoppingCart, Filter, SlidersHorizontal, ArrowRight, PackageX } from 'lucide-react'
import { api } from '../lib/api'
import { useStore } from '../context/StoreContext'
import type { CategoriaResponse, ProductoResponse } from '../types/api'
import { Navbar } from '../components/Navbar'
import { Badge, Button, Card } from '../components/ui/Primitives'

export function CatalogPage() {
  const { addToCart } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()
  const [q, setQ] = useState(searchParams.get('q') ?? '')
  const [idCategoria, setIdCategoria] = useState<number | undefined>(undefined)
  const [precioMin, setPrecioMin] = useState<string>('')
  const [precioMax, setPrecioMax] = useState<string>('')
  const [soloEnStock, setSoloEnStock] = useState(false)
  const [sort, setSort] = useState('fechaCreacion,desc')
  const [page, setPage] = useState(0)

  const [categorias, setCategorias] = useState<CategoriaResponse[]>([])
  const [productos, setProductos] = useState<ProductoResponse[]>([])
  const [totalElements, setTotalElements] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api.getCategorias().then(setCategorias).catch(() => {})
  }, [])

  const fetchProductos = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const min = precioMin !== '' ? Number(precioMin) : undefined
      const max = precioMax !== '' ? Number(precioMax) : undefined
      if (min !== undefined && max !== undefined && min > max) {
        setError('El precio mínimo no puede ser mayor que el máximo.')
        setLoading(false)
        return
      }
      const res = await api.getProductos({
        q: q || undefined,
        idCategoria,
        precioMin: min,
        precioMax: max,
        soloEnStock,
        page,
        size: 12,
        sort,
      })
      setProductos(res.content)
      setTotalElements(res.totalElements)
      setTotalPages(res.totalPages)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al cargar el catálogo.')
    } finally {
      setLoading(false)
    }
  }, [q, idCategoria, precioMin, precioMax, soloEnStock, page, sort])

  useEffect(() => {
    fetchProductos()
  }, [fetchProductos])

  const limpiarFiltros = () => {
    setQ('')
    setIdCategoria(undefined)
    setPrecioMin('')
    setPrecioMax('')
    setSoloEnStock(false)
    setPage(0)
    setSearchParams({})
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        onSearch={(text) => {
          setQ(text)
          setPage(0)
        }}
      />

      <main className="mx-auto max-w-7xl px-6 py-6">
        {/* Hero Banner */}
        <section className="mb-6 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-600 p-7 text-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100 mb-3">
              ✦ COLECCIÓN WORKSPACE 2026 · STOCK EN TIEMPO REAL
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Tecnología esencial diseñada para tu productividad diaria
            </h1>
            <p className="mt-2 text-sm text-slate-200">
              Explora nuestro catálogo verificado con filtros por categoría, rango de precio y disponibilidad instantánea.
            </p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-center">
              <div className="text-2xl font-extrabold">{totalElements}</div>
              <div className="text-xs text-slate-200">Productos activos</div>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-center">
              <div className="text-2xl font-extrabold">48h</div>
              <div className="text-xs text-slate-200">Despacho estándar</div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-6 items-start">
          {/* Faceted Sidebar */}
          <Card className="p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-bold text-slate-900">
                <Filter className="h-4 w-4 text-blue-600" /> Filtros
              </span>
              <button onClick={limpiarFiltros} className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">
                Limpiar todo
              </button>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-2.5">Categorías</h3>
              <div className="flex flex-col gap-1.5 text-sm">
                <button
                  onClick={() => { setIdCategoria(undefined); setPage(0) }}
                  className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left cursor-pointer ${
                    !idCategoria ? 'bg-blue-50 font-bold text-blue-700' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>Todas las categorías</span>
                </button>
                {categorias.map((cat) => (
                  <button
                    key={cat.idCategoria}
                    onClick={() => { setIdCategoria(cat.idCategoria); setPage(0) }}
                    className={`flex items-center justify-between rounded-lg px-2.5 py-1.5 text-left cursor-pointer ${
                      idCategoria === cat.idCategoria ? 'bg-blue-50 font-bold text-blue-700' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{cat.nombre}</span>
                    <span className="text-xs text-slate-400">{cat.productosActivos}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-2.5">Rango de precio</h3>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  placeholder="Mín $"
                  value={precioMin}
                  onChange={(e) => { setPrecioMin(e.target.value); setPage(0) }}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Máx $"
                  value={precioMax}
                  onChange={(e) => { setPrecioMax(e.target.value); setPage(0) }}
                  className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <label className="flex items-center justify-between text-sm text-slate-700 cursor-pointer">
                <span>Solo productos en stock</span>
                <input
                  type="checkbox"
                  checked={soloEnStock}
                  onChange={(e) => { setSoloEnStock(e.target.checked); setPage(0) }}
                  className="h-4 w-4 accent-blue-600"
                />
              </label>
            </div>
          </Card>

          {/* Product Grid */}
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                Mostrando <strong>{productos.length}</strong> de <strong>{totalElements}</strong> productos
              </p>
              <div className="flex items-center gap-2 text-sm">
                <SlidersHorizontal className="h-4 w-4 text-slate-400" />
                <select
                  aria-label="Ordenar productos"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                >
                  <option value="fechaCreacion,desc">Más recientes</option>
                  <option value="precio,asc">Menor precio</option>
                  <option value="precio,desc">Mayor precio</option>
                  <option value="nombre,asc">Nombre A–Z</option>
                </select>
              </div>
            </div>

            {error && (
              <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <Card key={n} className="h-80 animate-pulse bg-slate-100" />
                ))}
              </div>
            ) : productos.length === 0 ? (
              <Card className="p-12 text-center flex flex-col items-center gap-3">
                <PackageX className="h-10 w-10 text-slate-400" />
                <h2 className="text-lg font-bold text-slate-900">No encontramos productos con esos filtros</h2>
                <p className="text-sm text-slate-500">Prueba ajustando el texto de búsqueda o limpiando los filtros activos.</p>
                <Button variant="outline" onClick={limpiarFiltros}>Limpiar filtros</Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {productos.map((p) => {
                  const agotado = p.stock === 0
                  const badgeVariant = agotado ? 'red' : p.stock <= 5 ? 'amber' : 'green'
                  const stockLabel = agotado ? 'Agotado' : p.stock <= 5 ? `Últimas ${p.stock} uds` : `${p.stock} en stock`
                  return (
                    <Card key={p.idProducto} className="overflow-hidden flex flex-col">
                      <Link to={`/productos/${p.idProducto}`} className="relative h-48 bg-slate-100 flex items-center justify-center overflow-hidden">
                        {p.imagenUrl ? (
                          <img src={p.imagenUrl} alt={p.nombre} className={`h-full w-full object-cover ${agotado ? 'opacity-50 grayscale' : ''}`} />
                        ) : (
                          <span className="text-xs font-semibold text-slate-400">{p.sku}</span>
                        )}
                      </Link>
                      <div className="p-4 flex flex-col gap-2 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="blue">{p.categoriaNombre}</Badge>
                          <Badge variant={badgeVariant}>{stockLabel}</Badge>
                        </div>
                        <Link to={`/productos/${p.idProducto}`} className="font-bold text-slate-900 hover:text-blue-600 line-clamp-2">
                          {p.nombre}
                        </Link>
                        {p.descripcion && <p className="text-xs text-slate-500 line-clamp-2">{p.descripcion}</p>}
                        <div className="mt-auto pt-3 border-t border-slate-100 flex items-baseline justify-between">
                          <div>
                            <span className="text-xl font-extrabold text-slate-900">${p.precio.toFixed(2)}</span>
                            <span className="ml-1 text-[11px] text-slate-500">IVA incl.</span>
                          </div>
                          <Link to={`/productos/${p.idProducto}`} className="text-xs font-semibold text-blue-600 inline-flex items-center gap-1 hover:underline">
                            Detalle <ArrowRight className="h-3 w-3" />
                          </Link>
                        </div>
                        <Button
                          variant={agotado ? 'outline' : 'primary'}
                          disabled={agotado}
                          onClick={() => addToCart(p, 1)}
                          className="w-full mt-1"
                        >
                          <ShoppingCart className="h-4 w-4" />
                          {agotado ? 'Sin existencias' : 'Agregar al carrito'}
                        </Button>
                      </div>
                    </Card>
                  )
                })}
              </div>
            )}

            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-sm text-slate-600">
                <span>Página {page + 1} de {totalPages}</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                    ← Anterior
                  </Button>
                  <Button variant="outline" size="sm" disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>
                    Siguiente →
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
