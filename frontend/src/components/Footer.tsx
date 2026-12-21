import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, Truck, RotateCcw, Headphones, Mail, Cookie, CheckCircle2 } from 'lucide-react'
import { openCookieSettings } from './CookieBanner'
import { useStore } from '../context/StoreContext'

export function Footer() {
  const { notify } = useStore()
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      notify('Ingresa un correo válido para suscribirte al boletín.', 'error')
      return
    }
    setSubscribed(true)
    setEmail('')
    notify('¡Gracias por suscribirte! Recibirás ofertas y novedades de NexoShop Pro.')
  }

  return (
    <footer className="mt-12 border-t border-slate-200 bg-slate-900 text-slate-300">
      {/* Franja de garantías y confianza */}
      <div className="border-b border-slate-800 bg-slate-950/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-blue-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-white">Envío asegurado 48h</div>
              <div className="text-[11px] text-slate-400">Rastreo en tiempo real</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-white">Garantía 12 meses</div>
              <div className="text-[11px] text-slate-400">Cobertura directa NexoShop</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw className="h-5 w-5 text-amber-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-white">Devolución 30 días</div>
              <div className="text-[11px] text-slate-400">Cambios simples sin trabas</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Headphones className="h-5 w-5 text-indigo-400 shrink-0" />
            <div>
              <div className="text-xs font-bold text-white">Soporte dedicado</div>
              <div className="text-[11px] text-slate-400">Tickets y centro de ayuda</div>
            </div>
          </div>
        </div>
      </div>

      {/* Columnas principales */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <Link to="/" className="flex items-center gap-2 font-extrabold text-lg text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-sm">
              N
            </span>
            <span>NexoShop Pro</span>
          </Link>
          <p className="mt-3 text-xs text-slate-400 leading-relaxed">
            Tecnología esencial para productividad, audio, ergonomía y conectividad con inventario verificado en tiempo real.
          </p>
          <p className="mt-3 text-xs text-slate-400">
            Atención: <strong className="text-slate-200">soporte@nexoshop.com</strong>
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Tienda</h3>
          <ul className="flex flex-col gap-2 text-xs">
            <li><Link to="/" className="hover:text-white transition-colors">Catálogo de productos</Link></li>
            <li><Link to="/carrito" className="hover:text-white transition-colors">Carrito de compras</Link></li>
            <li><Link to="/mis-ordenes" className="hover:text-white transition-colors">Mis órdenes y rastreo</Link></li>
            <li><Link to="/login" className="hover:text-white transition-colors">Mi cuenta / Registro</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Soporte y Legal</h3>
          <ul className="flex flex-col gap-2 text-xs">
            <li><Link to="/soporte" className="hover:text-white transition-colors">Centro de ayuda y Soporte</Link></li>
            <li><Link to="/devoluciones" className="hover:text-white transition-colors">Envíos, Devoluciones y Garantía</Link></li>
            <li><Link to="/terminos" className="hover:text-white transition-colors">Términos y Condiciones</Link></li>
            <li><Link to="/privacidad" className="hover:text-white transition-colors">Política de Privacidad</Link></li>
            <li><Link to="/cookies" className="hover:text-white transition-colors">Política de Cookies</Link></li>
            <li>
              <button
                type="button"
                onClick={openCookieSettings}
                className="inline-flex items-center gap-1.5 text-blue-400 hover:text-blue-300 font-semibold cursor-pointer"
              >
                <Cookie className="h-3.5 w-3.5" /> Configurar cookies
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-white mb-3">Novedades y Ofertas</h3>
          <p className="text-xs text-slate-400 mb-3">
            Recibe lanzamientos exclusivos y descuentos de temporada directamente en tu correo.
          </p>
          {subscribed ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> ¡Suscripción confirmada!
            </div>
          ) : (
            <form onSubmit={handleNewsletter} className="flex flex-col gap-2">
              <div className="flex items-center rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 focus-within:border-blue-500">
                <Mail className="h-4 w-4 text-slate-400 mr-2 shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  aria-label="Correo para boletín"
                  className="w-full min-w-0 bg-transparent text-xs text-white placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Suscribirme
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Pie inferior */}
      <div className="border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <span>© 2026 NexoShop Pro — Mini Comercio Electrónico. Todos los derechos reservados.</span>
          <span>Pagos protegidos · Cifrado TLS/BCrypt · Precios con IVA incluido</span>
        </div>
      </div>
    </footer>
  )
}
