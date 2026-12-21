import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api } from '../lib/api'
import type { AuthResponse, CarritoResponse, ProductoResponse } from '../types/api'

interface GuestCartItem {
  producto: ProductoResponse
  cantidad: number
}

interface ToastMessage {
  id: number
  type: 'success' | 'error' | 'info'
  text: string
}

interface StoreContextValue {
  user: AuthResponse | null
  carrito: CarritoResponse
  loadingCart: boolean
  toasts: ToastMessage[]
  notify: (text: string, type?: 'success' | 'error' | 'info') => void
  loginSuccess: (auth: AuthResponse) => Promise<void>
  logout: () => void
  refreshCarrito: () => Promise<void>
  addToCart: (producto: ProductoResponse, cantidad?: number) => Promise<void>
  updateCartItem: (idItemOrProd: number, cantidad: number) => Promise<void>
  removeCartItem: (idItemOrProd: number) => Promise<void>
  clearCart: () => Promise<void>
}

const EMPTY_CART: CarritoResponse = {
  idCarrito: null,
  totalUnidades: 0,
  subtotal: 0,
  impuestos: 0,
  total: 0,
  listoParaCheckout: false,
  items: [],
}

const StoreContext = createContext<StoreContextValue | null>(null)

function buildGuestCartResponse(items: GuestCartItem[]): CarritoResponse {
  const mapped = items.map((g) => {
    const subtotal = Number((g.producto.precio * g.cantidad).toFixed(2))
    const alertaStock = !g.producto.activo || g.cantidad > g.producto.stock
    return {
      idItemCarrito: g.producto.idProducto,
      idProducto: g.producto.idProducto,
      sku: g.producto.sku,
      nombreProducto: g.producto.nombre,
      imagenUrl: g.producto.imagenUrl,
      precioUnitario: g.producto.precio,
      cantidad: g.cantidad,
      stockDisponible: g.producto.stock,
      subtotal,
      alertaStock,
    }
  })
  const totalUnidades = mapped.reduce((a, b) => a + b.cantidad, 0)
  const subtotal = Number(mapped.reduce((a, b) => a + b.subtotal, 0).toFixed(2))
  const impuestos = Number((subtotal * 0.16).toFixed(2))
  const total = Number((subtotal + impuestos).toFixed(2))
  return {
    idCarrito: null,
    totalUnidades,
    subtotal,
    impuestos,
    total,
    listoParaCheckout: mapped.length > 0 && mapped.every((i) => !i.alertaStock),
    items: mapped,
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthResponse | null>(() => {
    try {
      const raw = localStorage.getItem('nexoshop_auth')
      return raw ? (JSON.parse(raw) as AuthResponse) : null
    } catch {
      return null
    }
  })
  const [guestItems, setGuestItems] = useState<GuestCartItem[]>(() => {
    try {
      const raw = localStorage.getItem('nexoshop_guest_cart')
      return raw ? (JSON.parse(raw) as GuestCartItem[]) : []
    } catch {
      return []
    }
  })
  const [serverCart, setServerCart] = useState<CarritoResponse>(EMPTY_CART)
  const [loadingCart, setLoadingCart] = useState(false)
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const notify = useCallback((text: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, type, text }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3500)
  }, [])

  const refreshCarrito = useCallback(async () => {
    if (!user) return
    setLoadingCart(true)
    try {
      const data = await api.getCarrito()
      setServerCart(data)
    } catch {
      // keep previous state
    } finally {
      setLoadingCart(false)
    }
  }, [user])

  useEffect(() => {
    if (user) {
      refreshCarrito()
    }
  }, [user, refreshCarrito])

  useEffect(() => {
    localStorage.setItem('nexoshop_guest_cart', JSON.stringify(guestItems))
  }, [guestItems])

  const loginSuccess = useCallback(async (auth: AuthResponse) => {
    localStorage.setItem('nexoshop_auth', JSON.stringify(auth))
    setUser(auth)
    if (guestItems.length > 0 && auth.rol === 'CLIENTE') {
      try {
        const merged = await api.fusionarCarrito(
          guestItems.map((g) => ({ idProducto: g.producto.idProducto, cantidad: g.cantidad }))
        )
        setServerCart(merged)
        setGuestItems([])
        localStorage.removeItem('nexoshop_guest_cart')
      } catch {
        // fallback to refresh
      }
    }
  }, [guestItems])

  const logout = useCallback(() => {
    localStorage.removeItem('nexoshop_auth')
    setUser(null)
    setServerCart(EMPTY_CART)
    notify('Sesión cerrada correctamente.', 'info')
  }, [notify])

  const addToCart = useCallback(async (producto: ProductoResponse, cantidad = 1) => {
    if (!producto.activo || producto.stock <= 0) {
      notify('Este producto se encuentra agotado.', 'error')
      return
    }
    if (user) {
      try {
        const updated = await api.agregarAlCarrito(producto.idProducto, cantidad)
        setServerCart(updated)
        notify(`"${producto.nombre}" agregado al carrito.`)
      } catch (e: unknown) {
        notify(e instanceof Error ? e.message : 'No se pudo agregar al carrito.', 'error')
      }
      return
    }
    setGuestItems((prev) => {
      const idx = prev.findIndex((i) => i.producto.idProducto === producto.idProducto)
      const currentQty = idx >= 0 ? prev[idx].cantidad : 0
      if (currentQty + cantidad > producto.stock) {
        notify(`Solo quedan ${producto.stock} unidades disponibles.`, 'error')
        return prev
      }
      notify(`"${producto.nombre}" agregado al carrito.`)
      if (idx >= 0) {
        const copy = [...prev]
        copy[idx] = { ...copy[idx], cantidad: currentQty + cantidad }
        return copy
      }
      return [...prev, { producto, cantidad }]
    })
  }, [user, notify])

  const updateCartItem = useCallback(async (idItemOrProd: number, cantidad: number) => {
    if (cantidad < 1) return
    if (user) {
      try {
        const updated = await api.actualizarItemCarrito(idItemOrProd, cantidad)
        setServerCart(updated)
      } catch (e: unknown) {
        notify(e instanceof Error ? e.message : 'Error al actualizar cantidad.', 'error')
      }
      return
    }
    setGuestItems((prev) =>
      prev.map((g) =>
        g.producto.idProducto === idItemOrProd
          ? { ...g, cantidad: Math.min(g.producto.stock, cantidad) }
          : g
      )
    )
  }, [user, notify])

  const removeCartItem = useCallback(async (idItemOrProd: number) => {
    if (user) {
      try {
        const updated = await api.eliminarItemCarrito(idItemOrProd)
        setServerCart(updated)
        notify('Producto eliminado del carrito.', 'info')
      } catch (e: unknown) {
        notify(e instanceof Error ? e.message : 'Error al eliminar producto.', 'error')
      }
      return
    }
    setGuestItems((prev) => prev.filter((g) => g.producto.idProducto !== idItemOrProd))
    notify('Producto eliminado del carrito.', 'info')
  }, [user, notify])

  const clearCart = useCallback(async () => {
    if (user) {
      try {
        const updated = await api.vaciarCarrito()
        setServerCart(updated)
        notify('Carrito vaciado.', 'info')
      } catch (e: unknown) {
        notify(e instanceof Error ? e.message : 'Error al vaciar carrito.', 'error')
      }
      return
    }
    setGuestItems([])
    notify('Carrito vaciado.', 'info')
  }, [user, notify])

  const carrito = user ? serverCart : buildGuestCartResponse(guestItems)

  return (
    <StoreContext.Provider
      value={{
        user,
        carrito,
        loadingCart,
        toasts,
        notify,
        loginSuccess,
        logout,
        refreshCarrito,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
      }}
    >
      {children}
      {/* Toast viewport (shadcn style) */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`rounded-lg border px-4 py-3 text-sm font-medium shadow-lg transition-all ${
              t.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-800'
                : t.type === 'info'
                ? 'border-blue-200 bg-blue-50 text-blue-900'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider')
  return ctx
}
