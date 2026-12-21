import React from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider, useStore } from './context/StoreContext'
import { CookieBanner } from './components/CookieBanner'
import { CatalogPage } from './pages/CatalogPage'
import { ProductDetailPage } from './pages/ProductDetailPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { LoginRegisterPage } from './pages/LoginRegisterPage'
import { MisOrdenesPage } from './pages/MisOrdenesPage'
import { AdminDashboardPage } from './pages/AdminDashboardPage'
import { SupportPage } from './pages/SupportPage'
import { LegalPage } from './pages/LegalPage'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user } = useStore()
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { user } = useStore()
  if (!user) return <Navigate to="/login" replace />
  if (user.rol !== 'ADMIN') return <Navigate to="/" replace />
  return <>{children}</>
}

export function AppRoutes() {
  return (
    <>
      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/productos/:id" element={<ProductDetailPage />} />
        <Route path="/carrito" element={<CartPage />} />
        <Route path="/login" element={<LoginRegisterPage />} />
        <Route path="/soporte" element={<SupportPage />} />
        <Route path="/terminos" element={<LegalPage topic="terminos" />} />
        <Route path="/privacidad" element={<LegalPage topic="privacidad" />} />
        <Route path="/cookies" element={<LegalPage topic="cookies" />} />
        <Route path="/devoluciones" element={<LegalPage topic="devoluciones" />} />
        <Route path="/checkout" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
        <Route path="/mis-ordenes" element={<RequireAuth><MisOrdenesPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAdmin><AdminDashboardPage /></RequireAdmin>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <CookieBanner />
    </>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </StoreProvider>
  )
}
