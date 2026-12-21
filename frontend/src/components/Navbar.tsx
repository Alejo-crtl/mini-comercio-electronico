import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ShoppingCart, User, LogOut, ShieldCheck, Package, X, Headphones } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Badge, Button } from './ui/Primitives'

export function Navbar({
  onSearch,
  initialQuery = '',
}: {
  onSearch?: (q: string) => void
  initialQuery?: string
}) {
  const { user, carrito, logout } = useStore()
  const [query, setQuery] = useState(initialQuery)
  const navigate = useNavigate()

  useEffect(() => {
    setQuery(initialQuery)
  }, [initialQuery])

  const triggerSearch = (value: string) => {
    if (onSearch) {
      onSearch(value)
    } else {
      navigate(value ? `/?q=${encodeURIComponent(value)}` : '/')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    triggerSearch(query.trim())
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      <div className="bg-slate-900 px-3 sm:px-6 py-1.5 text-[11px] sm:text-xs text-slate-200 flex items-center justify-between gap-2">
        <span className="truncate min-w-0">
          <strong className="text-blue-400">NexoShop Pro</strong> — Envío 48h · Precios con IVA · Stock real
        </span>
        <div className="flex items-center gap-3 shrink-0">
          <Link to="/soporte" className="inline-flex items-center gap-1 text-blue-300 hover:text-white font-semibold">
            <Headphones className="h-3.5 w-3.5" /> <span>Soporte</span>
          </Link>
          <Link to="/terminos" className="hidden md:inline text-slate-400 hover:text-white">Términos</Link>
        </div>
      </div>

      <div className="border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2 font-extrabold text-base sm:text-lg text-slate-900 tracking-tight shrink-0">
            <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm text-sm sm:text-base">
              N
            </span>
            <span>NexoShop</span>
            <Badge variant="blue" className="hidden lg:inline-flex">v3.0</Badge>
          </Link>

          {/* Desktop Search */}
          <form
            onSubmit={handleSubmit}
            className="hidden md:flex flex-1 max-w-md items-center rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 focus-within:border-blue-600 focus-within:bg-white transition-colors"
          >
            <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar productos, categorías o SKU..."
              aria-label="Buscar productos"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => { setQuery(''); triggerSearch('') }}
                className="text-slate-400 hover:text-slate-700 mr-1.5 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">Enter</kbd>
          </form>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Link to="/carrito">
              <Button variant="outline" size="sm" aria-label="Ver carrito de compras" className="px-2.5 sm:px-3.5 sm:min-h-[40px]">
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline text-sm">Carrito</span>
                <Badge variant="dark" className="px-1.5 py-0 text-[11px]">{carrito.totalUnidades}</Badge>
              </Button>
            </Link>

            {user ? (
              <div className="flex items-center gap-1 sm:gap-1.5">
                {user.rol === 'ADMIN' ? (
                  <Link to="/admin">
                    <Button variant="secondary" size="sm" className="px-2.5 sm:px-3.5 sm:min-h-[40px]">
                      <ShieldCheck className="h-4 w-4" />
                      <span className="hidden sm:inline text-sm">Admin</span>
                    </Button>
                  </Link>
                ) : (
                  <Link to="/mis-ordenes">
                    <Button variant="outline" size="sm" className="px-2.5 sm:px-3.5 sm:min-h-[40px]">
                      <Package className="h-4 w-4" />
                      <span className="hidden sm:inline text-sm">Órdenes</span>
                    </Button>
                  </Link>
                )}
                <Button variant="ghost" size="sm" onClick={logout} title="Cerrar sesión" aria-label="Cerrar sesión" className="px-2 sm:min-h-[40px]">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Link to="/login">
                <Button variant="secondary" size="sm" className="px-2.5 sm:px-4 sm:min-h-[40px]">
                  <User className="h-4 w-4" />
                  <span className="text-xs sm:text-sm">Cuenta</span>
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Search Bar (< md) */}
        <div className="md:hidden border-t border-slate-100 px-3 py-2 bg-slate-50">
          <form
            onSubmit={handleSubmit}
            className="flex items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 focus-within:border-blue-600"
          >
            <Search className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar productos o SKU..."
              aria-label="Buscar productos móvil"
              className="w-full min-w-0 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                aria-label="Limpiar búsqueda móvil"
                onClick={() => { setQuery(''); triggerSearch('') }}
                className="text-slate-400 hover:text-slate-700 ml-1.5 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button type="submit" className="text-xs font-bold text-blue-600 ml-2 shrink-0 cursor-pointer">
                Buscar
              </button>
            )}
          </form>
        </div>
      </div>
    </header>
  )
}
