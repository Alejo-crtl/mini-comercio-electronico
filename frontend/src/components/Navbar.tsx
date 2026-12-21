import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ShoppingCart, User, LogOut, ShieldCheck, Package } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { Badge, Button } from './ui/Primitives'

export function Navbar({ onSearch }: { onSearch?: (q: string) => void }) {
  const { user, carrito, logout } = useStore()
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (onSearch) {
      onSearch(query)
    } else {
      navigate(`/?q=${encodeURIComponent(query)}`)
    }
  }

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-slate-900 px-6 py-2 text-xs text-slate-200 flex items-center justify-between">
        <span>
          <strong className="text-blue-400">NexoShop Pro</strong> — Envío estándar garantizado · Precios transparentes con IVA · Stock verificado en tiempo real
        </span>
        <span className="hidden sm:inline text-slate-400">React + Spring Boot + PostgreSQL</span>
      </div>
      <div className="border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
          <Link to="/" className="flex items-center gap-2.5 font-extrabold text-lg text-slate-900 tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-sm">
              N
            </span>
            NexoShop
            <Badge variant="blue" className="hidden sm:inline-flex">v3.0</Badge>
          </Link>

          <form onSubmit={handleSubmit} className="hidden md:flex flex-1 max-w-md items-center rounded-lg border border-slate-200 bg-slate-100 px-3 py-1.5 focus-within:border-blue-600 focus-within:bg-white">
            <Search className="h-4 w-4 text-slate-400 mr-2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar productos, categorías o SKU..."
              aria-label="Buscar productos"
              className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">Ctrl K</kbd>
          </form>

          <div className="flex items-center gap-2">
            <Link to="/carrito">
              <Button variant="outline" size="md" aria-label="Ver carrito de compras">
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline">Carrito</span>
                <Badge variant="dark" className="px-2 py-0 text-[11px]">{carrito.totalUnidades}</Badge>
              </Button>
            </Link>

            {user ? (
              <div className="flex items-center gap-1.5">
                {user.rol === 'ADMIN' ? (
                  <Link to="/admin">
                    <Button variant="secondary" size="md">
                      <ShieldCheck className="h-4 w-4" />
                      <span className="hidden sm:inline">Panel Admin</span>
                    </Button>
                  </Link>
                ) : (
                  <Link to="/mis-ordenes">
                    <Button variant="outline" size="md">
                      <Package className="h-4 w-4" />
                      <span className="hidden sm:inline">Mis Órdenes</span>
                    </Button>
                  </Link>
                )}
                <Button variant="ghost" size="md" onClick={logout} title="Cerrar sesión" aria-label="Cerrar sesión">
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Link to="/login">
                <Button variant="secondary" size="md">
                  <User className="h-4 w-4" />
                  <span>Cuenta</span>
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
