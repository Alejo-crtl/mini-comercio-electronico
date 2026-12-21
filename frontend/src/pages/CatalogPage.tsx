import { useEffect, useState, useCallback, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ShoppingCart, Filter, SlidersHorizontal, ArrowRight, PackageX, X, Heart } from 'lucide-react'
import { api } from '../lib/api'
import { useStore } from '../context/StoreContext'
import type { CategoriaResponse, ProductoResponse } from '../types/api'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { PriceRangeFilter } from '../components/PriceRangeFilter'
import { Badge, Button, Card, Sheet } from '../components/ui/Primitives'

export function CatalogPage() {
  const { addToCart } = useStore()
  const [searchParams, setSearchParams] = useSearchParams()

  // Filtros aplicados (SOLO estos disparan consulta a la API)
  const [q, setQ] = useState(searchParams.get('q') ?? '')
  const [idCategoria, setIdCategoria] = useState<number | undefined>(undefined)
  const [appliedMin, setAppliedMin] = useState<number | undefined>(undefined)
  const [appliedMax, setAppliedMax] = useState<number | undefined>(undefined)
  const [soloEnStock, setSoloEnStock] = useState(false)
  const [soloFavoritos, setSoloFavoritos] = useState(false)
  const [favoritos, setFavoritos] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('nexoshop_favoritos')
      return raw ? (JSON.parse(raw) as number[]) : []
    } catch {
      return []
    }
  })
  const [sort, setSort] = useState('fechaCreacion,desc')
  const [page, setPage] = useState(0)

  // Drawer de filtros para teléfono/tablet
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  // Datos con stale-while-revalidate (sin parpadeo)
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

  const handleApplyPrice = useCallback((min?: number, max?: number) => {
    setAppliedMin(min)
    setAppliedMax(max)
    setPage(0)
    setMobileFiltersOpen(false)
  }, [])

  const toggleFavorito = useCallback((idProducto: number) => {
    setFavoritos((prev) => {
      const next = prev.includes(idProducto) ? prev.filter((id) => id !== idProducto) : [...prev, idProducto]
      try { localStorage.setItem('nexoshop_favoritos', JSON.stringify(next)) } catch {}
      return next
    })
  }, [])

  const limpiarFiltros = useCallback(() => {
    setQ('')
    setIdCategoria(undefined)
    setAppliedMin(undefined)
    setAppliedMax(undefined)
    setSoloEnStock(false)
    setSoloFavoritos(false)
    setPage(0)
    setSearchParams({})
    setMobileFiltersOpen(false)
  }, [setSearchParams])

  const activeFilterCount =
    (idCategoria ? 1 : 0) +
    (appliedMin !== undefined || appliedMax !== undefined ? 1 : 0) +
    (soloEnStock ? 1 : 0) +
    (soloFavoritos ? 1 : 0) +
    (q ? 1 : 0)

  const displayedProductos = soloFavoritos ? productos.filter((p) => favoritos.includes(p.idProducto)) : productos

  const selectedCatName = categorias.find((c) => c.idCategoria === idCategoria)?.nombre

  const renderFilterSections = (prefix: string, hideHeading = false) => (
    <div className="flex flex-col gap-5">
      {(!hideHeading || activeFilterCount > 0) && (
        <div className="flex items-center justify-between">
          {!hideHeading ? (
            <span className="flex items-center gap-2 font-bold text-slate-900">
              <Filter className="h-4 w-4 text-blue-600" /> Filtros
            </span>
          ) : (
            <span className="text-xs font-medium text-slate-500">
              {activeFilterCount} filtro(s) activo(s)
            </span>
          )}
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
            >
              Limpiar todo
            </button>
          )}
        </div>
      )}

      <div>
        <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Categorías</h3>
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

      <PriceRangeFilter
        idPrefix={prefix}
        appliedMin={appliedMin}
        appliedMax={appliedMax}
        onApply={handleApplyPrice}
      />

      <div className="border-t border-slate-200 pt-4 flex flex-col gap-2">
        <label className="flex items-center justify-between text-sm text-slate-700 cursor-pointer py-1">
          <span>Solo productos en stock</span>
          <input
            type="checkbox"
            checked={soloEnStock}
            onChange={(e) => { setSoloEnStock(e.target.checked); setPage(0) }}
            className="h-4 w-4 accent-blue-600 cursor-pointer"
          />
        </label>
        <label className="flex items-center justify-between text-sm text-slate-700 cursor-pointer py-1">
          <span className="inline-flex items-center gap-1.5">
            <Heart className="h-3.5 w-3.5 text-rose-500" /> Mis favoritos ({favoritos.length})
          </span>
          <input
            type="checkbox"
            checked={soloFavoritos}
            onChange={(e) => setSoloFavoritos(e.target.checked)}
            className="h-4 w-4 accent-rose-500 cursor-pointer"
          />
        </label>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-50 w-full overflow-x-hidden">
      <Navbar
        initialQuery={q}
        onSearch={(text) => {
          setQ(text)
          setPage(0)
        }}
      />

      <main className="mx-auto max-w-7xl px-3 sm:px-6 py-4 sm:py-6">
        {/* Hero compacto en teléfono (deja ver productos arriba del pliegue) y amplio en escritorio */}
        <section className="mb-4 sm:mb-6 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-600 p-4 sm:p-7 text-white shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-blue-100">
                ✦ COLECCIÓN WORKSPACE 2026
              </span>
              <span className="md:hidden inline-flex rounded-full bg-blue-500/30 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                {totalElements} activos · Envío 48h
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl md:text-3xl font-extrabold tracking-tight leading-snug">
              Tecnología esencial diseñada para tu productividad diaria
            </h1>
            <p className="hidden sm:block mt-1.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
              Explora nuestro catálogo verificado con filtros por categoría, rango de precio y disponibilidad instantánea.
            </p>
          </div>
          <div className="hidden md:flex gap-3 shrink-0">
            <div className="rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-center">
              <div className="text-2xl font-extrabold">{totalElements}</div>
              <div className="text-[11px] text-slate-200">Productos activos</div>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-center">
              <div className="text-2xl font-extrabold">48h</div>
              <div className="text-[11px] text-slate-200">Despacho estándar</div>
            </div>
          </div>
        </section>

        {/* Barra móvil de Filtros + Ordenamiento (< lg) */}
        <div className="lg:hidden mb-3.5 grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setMobileFiltersOpen(true)}
            className="w-full"
          >
            <Filter className="h-4 w-4 text-blue-600" />
            <span>Filtros</span>
            {activeFilterCount > 0 && <Badge variant="blue">{activeFilterCount}</Badge>}
          </Button>
          <select
            aria-label="Ordenar productos móvil"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full min-h-[40px] rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="fechaCreacion,desc">Ordenar: Recientes</option>
            <option value="precio,asc">Precio: Menor a mayor</option>
            <option value="precio,desc">Precio: Mayor a menor</option>
            <option value="nombre,asc">Nombre: A–Z</option>
          </select>
        </div>

        {/* Sheet lateral de Filtros en Teléfono/Tablet (solo se monta al abrirse -> 0 IDs duplicados) */}
        <Sheet
          open={mobileFiltersOpen}
          onClose={() => setMobileFiltersOpen(false)}
          title="Filtrar productos"
          description="Elige categoría o establece tu rango de precio y pulsa Aplicar."
        >
          {renderFilterSections('mobile', true)}
        </Sheet>

        <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-6 items-start">
          {/* Sidebar fijo en escritorio */}
          <Card className="hidden lg:block p-5 sticky top-28">
            {renderFilterSections('desktop')}
          </Card>

          {/* Grilla de productos */}
          <div className="min-w-0">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-xs sm:text-sm text-slate-600">
                  Mostrando <strong>{productos.length}</strong> de <strong>{totalElements}</strong> productos
                </p>
                {isFetching && (
                  <span className="text-xs font-medium text-blue-600 animate-pulse">Actualizando...</span>
                )}
                {q && (
                  <button
                    type="button"
                    onClick={() => { setQ(''); setPage(0); setSearchParams({}) }}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                  >
                    “{q}” <X className="h-3 w-3" />
                  </button>
                )}
                {selectedCatName && (
                  <button
                    type="button"
                    onClick={() => { setIdCategoria(undefined); setPage(0) }}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-semibold text-blue-700 hover:bg-blue-100 cursor-pointer"
                  >
                    {selectedCatName} <X className="h-3 w-3" />
                  </button>
                )}
                {(appliedMin !== undefined || appliedMax !== undefined) && (
                  <button
                    type="button"
                    onClick={() => { setAppliedMin(undefined); setAppliedMax(undefined); setPage(0) }}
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
              <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs sm:text-sm text-red-700">
                {error}
              </div>
            )}

            {initialLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <Card key={n} className="h-72 sm:h-80 animate-pulse bg-slate-100" />
                ))}
              </div>
            ) : displayedProductos.length === 0 ? (
              <Card className="p-8 sm:p-12 text-center flex flex-col items-center gap-3">
                <PackageX className="h-10 w-10 text-slate-400" />
                <h2 className="text-base sm:text-lg font-bold text-slate-900">No encontramos productos con esos filtros</h2>
                <p className="text-xs sm:text-sm text-slate-500">Prueba ajustando el rango de precio o limpiando los filtros activos.</p>
                <Button variant="outline" onClick={limpiarFiltros}>Limpiar filtros</Button>
              </Card>
            ) : (
              <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5 transition-opacity duration-200 ${isFetching ? 'opacity-65' : 'opacity-100'}`}>
                {displayedProductos.map((p) => {
                  const agotado = p.stock === 0
                  const esFav = favoritos.includes(p.idProducto)
                  const badgeVariant = agotado ? 'red' : p.stock <= 5 ? 'amber' : 'green'
                  const stockLabel = agotado ? 'Agotado' : p.stock <= 5 ? `Últimas ${p.stock} uds` : `${p.stock} en stock`
                  return (
                    <Card key={p.idProducto} className="group overflow-hidden flex flex-col hover:shadow-md transition-shadow relative">
                      <button
                        type="button"
                        aria-label={esFav ? `Quitar ${p.nombre} de favoritos` : `Guardar ${p.nombre} en favoritos`}
                        onClick={() => toggleFavorito(p.idProducto)}
                        className={`absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-xs transition-colors cursor-pointer ${
                          esFav ? 'bg-rose-500 border-rose-500 text-white shadow-sm' : 'bg-white/90 border-slate-200 text-slate-500 hover:text-rose-500'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${esFav ? 'fill-current' : ''}`} />
                      </button>
                      <Link to={`/productos/${p.idProducto}`} className="relative aspect-[16/10] sm:aspect-[4/3] bg-slate-100 flex items-center justify-center overflow-hidden">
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
                      <div className="p-3.5 sm:p-4 flex flex-col gap-2 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="blue">{p.categoriaNombre}</Badge>
                          <Badge variant={badgeVariant}>{stockLabel}</Badge>
                        </div>
                        <Link to={`/productos/${p.idProducto}`} className="font-bold text-sm sm:text-base text-slate-900 hover:text-blue-600 line-clamp-2">
                          {p.nombre}
                        </Link>
                        {p.descripcion && <p className="text-xs text-slate-500 line-clamp-2">{p.descripcion}</p>}
                        <div className="mt-auto pt-2.5 border-t border-slate-100 flex items-baseline justify-between">
                          <div>
                            <span className="text-lg sm:text-xl font-extrabold text-slate-900">${p.precio.toFixed(2)}</span>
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
      <Footer />
    </div>
  )
}
