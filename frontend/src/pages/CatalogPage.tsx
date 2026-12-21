import React, { useEffect, useState, useCallback, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ShoppingCart, Filter, SlidersHorizontal, ArrowRight, PackageX, X, Check } from 'lucide-react'
import { api } from '../lib/api'
import { useStore } from '../context/StoreContext'
import type { CategoriaResponse, ProductoResponse } from '../types/api'
import { Navbar } from '../components/Navbar'
import { Badge, Button, Card } from '../components/ui/Primitives'

export function CatalogPage() {
  const { addToCart } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()

  // Applied filters (only these trigger API queries)
  const [q, setQ] = useState(searchParams.get('q') ?? '')
  const [idCategoria, setIdCategoria] = useState<number | undefined>(undefined)
  const [appliedMin, setAppliedMin] = useState<number | undefined>(undefined)
  const [appliedMax, setAppliedMax] = useState<number | undefined>(undefined)
  const [soloEnStock, setSoloEnStock] = useState(false)
  const [sort, setSort] = useState('fechaCreacion,desc')
  const [page, setPage] = useState(0)

  // Draft price inputs (editing these does NOT reload the grid until user applies)
  const [draftMin, setDraftMin] = useState('')
  const [draftMax, setDraftMax] = useState('')
  const [priceError, setPriceError] = useState<string | null>(null)

  // Mobile filter drawer toggle
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  // Data state (stale-while-revalidate to eliminate flashing)
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([])
  const [productos, setProductos] = useState<ProductoResponse[]>([])
  const [totalElements, setTotalElements] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [initialLoading, setInitialLoading] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const hasLoadedOnce = useRef(false)

  useEffect(() => {
    api.getCategorias().then(setCategorias).catch(() => {})
  }, [])

  const fetchProductos = useCallback(async () => {
    if (!hasLoadedOnce.current) setInitialLoading(true)
    else setIsFetching(true)
    setError(null)
    try {
      const res = await api.getProductos({
        q: q || undefined,
        idCategoria,
        precioMin: appliedMin,
        precioMax: appliedMax,
        soloEnStock,
        page,
        size: 12,
        sort,
      })
      setProductos(res.content)
      setTotalElements(res.totalElements)
      setTotalPages(res.totalPages)
      hasLoadedOnce.current = true
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error al cargar el catálogo.')
    } finally {
      setInitialLoading(false)
      setIsFetching(false)
    }
  }, [q, idCategoria, appliedMin, appliedMax, soloEnStock, page, sort])

  useEffect(() => {
    fetchProductos()
  }, [fetchProductos])

  const handleApplyPrice = (e: React.FormEvent) => {
    e.preventDefault()
    setPriceError(null)
    const min = draftMin.trim() !== '' ? Number(draftMin) : undefined
    const max = draftMax.trim() !== '' ? Number(draftMax) : undefined
    if ((min !== undefined && (Number.isNaN(min) || min < 0)) || (max !== undefined && (Number.isNaN(max) || max < 0))) {
      setPriceError('Los precios deben ser números mayores o iguales a 0.')
      return
    }
    if (min !== undefined && max !== undefined && min > max) {
      setPriceError('El precio mínimo no puede ser mayor que el máximo.')
      return
    }
    setAppliedMin(min)
    setAppliedMax(max)
    setPage(0)
    setMobileFiltersOpen(false)
  }

  const limpiarFiltros = () => {
    setQ('')
    setIdCategoria(undefined)
    setDraftMin('')
    setDraftMax('')
    setAppliedMin(undefined)
    setAppliedMax(undefined)
    setPriceError(null)
    setSoloEnStock(false)
    setPage(0)
    setSearchParams({})
    setMobileFiltersOpen(false)
  }

  const activeFilterCount =
    (idCategoria ? 1 : 0) +
    (appliedMin !== undefined || appliedMax !== undefined ? 1 : 0) +
    (soloEnStock ? 1 : 0) +
    (q ? 1 : 0)

  const selectedCatName = categorias.find((c) => c.idCategoria === idCategoria)?.nombre

  const FiltersContent = (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 font-bold text-slate-900">
          <Filter className="h-4 w-4 text-blue-600" /> Filtros
        </span>
        {activeFilterCount > 0 && (
          <button onClick={limpiarFiltros} className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer">
            Limpiar todo
          </button>
        )}
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase text-slate-500 mb-2.5">Categorías</h3>
        <div className="flex flex-col gap-1 text-sm">
          <button
            type="button"
            onClick={() => { setIdCategoria(undefined); setPage(0); setMobileFiltersOpen(false) }}
            className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-left cursor-pointer transition-colors ${
              !idCategoria ? 'bg-blue-50 font-bold text-blue-700' : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span>Todas las categorías</span>
          </button>
          {categorias.map((cat) => (
            <button
              key={cat.idCategoria}
              type="button"
              onClick={() => { setIdCategoria(cat.idCategoria); setPage(0); setMobileFiltersOpen(false) }}
              className={`flex items-center justify-between rounded-lg px-2.5 py-2 text-left cursor-pointer transition-colors ${
                idCategoria === cat.idCategoria ? 'bg-blue-50 font-bold text-blue-700' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span>{cat.nombre}</span>
              <span className="text-xs text-slate-400">{cat.productosActivos}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range Form — manual apply so changing numbers NEVER flashes/reloads the page */}
      <form onSubmit={handleApplyPrice} className="border-t border-slate-200 pt-4 flex flex-col gap-2.5">
        <h3 className="text-xs font-bold uppercase text-slate-500">Rango de precio</h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="precio-min" className="sr-only">Precio mínimo</label>
            <input
              id="precio-min"
              type="number"
              min={0}
              step="1"
              placeholder="Mín $"
              value={draftMin}
              onChange={(e) => { setDraftMin(e.target.value); setPriceError(null) }}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="precio-max" className="sr-only">Precio máximo</label>
            <input
              id="precio-max"
              type="number"
              min={0}
              step="1"
              placeholder="Máx $"
              value={draftMax}
              onChange={(e) => { setDraftMax(e.target.value); setPriceError(null) }}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
        {priceError && (
          <p role="alert" className="text-[11px] font-semibold text-red-600 leading-snug">
            {priceError}
          </p>
        )}
        <Button type="submit" variant="outline" size="sm" className="w-full">
          <Check className="h-3.5 w-3.5" /> Aplicar rango
        </Button>
      </form>

      <div className="border-t border-slate-200 pt-4">
        <label className="flex items-center justify-between text-sm text-slate-700 cursor-pointer py-1">
          <span>Solo productos en stock</span>
          <input
            type="checkbox"
            checked={soloEnStock}
            onChange={(e) => { setSoloEnStock(e.target.checked); setPage(0) }}
            className="h-4 w-4 accent-blue-600 cursor-pointer"
          />
        </label>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar
        initialQuery={q}
        onSearch={(text) => {
          setQ(text)
          setPage(0)
        }}
      />

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-5 sm:py-6">
        {/* Responsive Hero Banner */}
        <section className="mb-6 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-600 p-5 sm:p-7 text-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="max-w-2xl">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] sm:text-xs font-semibold text-blue-100 mb-2.5">
              ✦ COLECCIÓN WORKSPACE 2026 · STOCK EN TIEMPO REAL
            </span>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
              Tecnología esencial diseñada para tu productividad diaria
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
              Explora nuestro catálogo verificado con filtros por categoría, rango de precio y disponibilidad instantánea.
            </p>
          </div>
          <div className="grid grid-cols-2 md:flex gap-3 shrink-0">
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 sm:px-5 py-3 text-center">
              <div className="text-xl sm:text-2xl font-extrabold">{totalElements}</div>
              <div className="text-[11px] text-slate-200">Productos activos</div>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 sm:px-5 py-3 text-center">
              <div className="text-xl sm:text-2xl font-extrabold">48h</div>
              <div className="text-[11px] text-slate-200">Despacho estándar</div>
            </div>
          </div>
        </section>

        {/* Mobile Filter Trigger (< lg) */}
        <div className="lg:hidden mb-4 flex items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="flex-1 sm:flex-none"
          >
            <Filter className="h-4 w-4 text-blue-600" />
            Filtros
            {activeFilterCount > 0 && <Badge variant="blue">{activeFilterCount}</Badge>}
          </Button>
          <div className="flex items-center gap-1.5">
            <SlidersHorizontal className="h-4 w-4 text-slate-400 hidden xs:block" />
            <select
              aria-label="Ordenar productos móvil"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
            >
              <option value="fechaCreacion,desc">Más recientes</option>
              <option value="precio,asc">Menor precio</option>
              <option value="precio,desc">Mayor precio</option>
              <option value="nombre,asc">Nombre A–Z</option>
            </select>
          </div>
        </div>

        {/* Mobile Collapsible Filters Panel */}
        {mobileFiltersOpen && (
          <Card className="lg:hidden mb-5 p-5 border-blue-200">
            {FiltersContent}
          </Card>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-6 items-start">
          {/* Desktop Sticky Faceted Sidebar */}
          <Card className="hidden lg:block p-5 sticky top-28">
            {FiltersContent}
          </Card>

          {/* Product Grid */}
          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs sm:text-sm text-slate-600">
                  Mostrando <strong>{productos.length}</strong> de <strong>{totalElements}</strong> productos
                </p>
                {isFetching && (
                  <span className="text-xs font-medium text-blue-600 animate-pulse">Actualizando...</span>
                )}
                {selectedCatName && (
                  <button
                    onClick={() => { setIdCategoria(undefined); setPage(0) }}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                  >
                    {selectedCatName} <X className="h-3 w-3" />
                  </button>
                )}
                {(appliedMin !== undefined || appliedMax !== undefined) && (
                  <button
                    onClick={() => { setDraftMin(''); setDraftMax(''); setAppliedMin(undefined); setAppliedMax(undefined); setPage(0) }}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                  >
                    Precio: ${appliedMin ?? 0}–${appliedMax ?? '∞'} <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="hidden lg:flex items-center gap-2 text-sm">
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

            {initialLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <Card key={n} className="h-80 animate-pulse bg-slate-100" />
                ))}
              </div>
            ) : productos.length === 0 ? (
              <Card className="p-10 sm:p-12 text-center flex flex-col items-center gap-3">
                <PackageX className="h-10 w-10 text-slate-400" />
                <h2 className="text-lg font-bold text-slate-900">No encontramos productos con esos filtros</h2>
                <p className="text-sm text-slate-500">Prueba ajustando el rango de precio, el buscador o limpiando los filtros activos.</p>
                <Button variant="outline" onClick={limpiarFiltros}>Limpiar filtros</Button>
              </Card>
            ) : (
              <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 transition-opacity duration-200 ${isFetching ? 'opacity-65' : 'opacity-100'}`}>
                {productos.map((p) => {
                  const agotado = p.stock === 0
                  const badgeVariant = agotado ? 'red' : p.stock <= 5 ? 'amber' : 'green'
                  const stockLabel = agotado ? 'Agotado' : p.stock <= 5 ? `Últimas ${p.stock} uds` : `${p.stock} en stock`
                  return (
                    <Card key={p.idProducto} className="group overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                      <Link to={`/productos/${p.idProducto}`} className="relative aspect-[4/3] bg-slate-100 flex items-center justify-center overflow-hidden">
                        {p.imagenUrl ? (
                          <img
                            src={p.imagenUrl}
                            alt={p.nombre}
                            loading="lazy"
                            className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 ${agotado ? 'opacity-50 grayscale' : ''}`}
                          />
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
              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4 text-xs sm:text-sm text-slate-600">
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
