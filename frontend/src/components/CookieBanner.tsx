import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react'
import { Button } from './ui/Primitives'

export interface CookiePreferences {
  esenciales: true
  analitica: boolean
  personalizacion: boolean
  fecha: string
}

const STORAGE_KEY = 'nexoshop_cookie_consent'

export function openCookieSettings() {
  window.dispatchEvent(new CustomEvent('nexoshop:open-cookie-settings'))
}

export function CookieBanner() {
  const [visible, setVisible] = useState(false)
  const [configOpen, setConfigOpen] = useState(false)
  const [analitica, setAnalitica] = useState(true)
  const [personalizacion, setPersonalizacion] = useState(true)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved) {
        setVisible(true)
      } else {
        const parsed = JSON.parse(saved) as CookiePreferences
        setAnalitica(Boolean(parsed.analitica))
        setPersonalizacion(Boolean(parsed.personalizacion))
      }
    } catch {
      setVisible(true)
    }

    const onOpenSettings = () => {
      setConfigOpen(true)
      setVisible(false)
    }
    window.addEventListener('nexoshop:open-cookie-settings', onOpenSettings)
    return () => window.removeEventListener('nexoshop:open-cookie-settings', onOpenSettings)
  }, [])

  const savePrefs = (nextAnalitica: boolean, nextPersonalizacion: boolean) => {
    const prefs: CookiePreferences = {
      esenciales: true,
      analitica: nextAnalitica,
      personalizacion: nextPersonalizacion,
      fecha: new Date().toISOString(),
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs))
    } catch {}
    setAnalitica(nextAnalitica)
    setPersonalizacion(nextPersonalizacion)
    setVisible(false)
    setConfigOpen(false)
  }

  return (
    <>
      {visible && (
        <div
          role="region"
          aria-label="Aviso de cookies"
          className="fixed bottom-3 left-3 right-3 sm:left-6 sm:right-6 lg:left-auto lg:right-6 lg:max-w-xl z-50 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md p-4 sm:p-5 shadow-2xl"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Cookie className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-extrabold text-slate-900">Tu privacidad y uso de cookies</h2>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Usamos cookies esenciales para el carrito y la sesión segura, y cookies opcionales para mejorar tu experiencia. Consulta nuestra{' '}
                <Link to="/cookies" className="font-semibold text-blue-600 hover:underline">Política de Cookies</Link>{' '}
                y{' '}
                <Link to="/privacidad" className="font-semibold text-blue-600 hover:underline">Privacidad</Link>.
              </p>
              <div className="mt-3.5 flex flex-col sm:flex-row gap-2">
                <Button variant="primary" size="sm" onClick={() => savePrefs(true, true)} className="w-full sm:w-auto">
                  Aceptar todas
                </Button>
                <Button variant="outline" size="sm" onClick={() => savePrefs(false, false)} className="w-full sm:w-auto">
                  Solo esenciales
                </Button>
                <Button variant="ghost" size="sm" onClick={() => { setVisible(false); setConfigOpen(true) }} className="w-full sm:w-auto">
                  <SlidersHorizontal className="h-3.5 w-3.5" /> Configurar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {configOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[1px] p-4" role="dialog" aria-modal="true" aria-label="Preferencias de cookies">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-blue-600" />
                <h2 className="text-base font-extrabold text-slate-900">Preferencias de Cookies</h2>
              </div>
              <button
                type="button"
                aria-label="Cerrar preferencias de cookies"
                onClick={() => setConfigOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-3.5 text-sm">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-start justify-between gap-3">
                <div>
                  <div className="font-bold text-slate-900">Cookies estrictamente necesarias</div>
                  <p className="text-xs text-slate-500 mt-0.5">Imprescindibles para el carrito de compras, la sesión JWT y la seguridad del checkout.</p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">Siempre activas</span>
              </div>

              <label className="rounded-xl border border-slate-200 p-3.5 flex items-start justify-between gap-3 cursor-pointer hover:bg-slate-50">
                <div>
                  <div className="font-bold text-slate-900">Cookies de analítica y rendimiento</div>
                  <p className="text-xs text-slate-500 mt-0.5">Nos ayudan a medir tiempos de carga y mejorar el catálogo de forma agregada.</p>
                </div>
                <input
                  type="checkbox"
                  checked={analitica}
                  onChange={(e) => setAnalitica(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-blue-600 cursor-pointer shrink-0"
                />
              </label>

              <label className="rounded-xl border border-slate-200 p-3.5 flex items-start justify-between gap-3 cursor-pointer hover:bg-slate-50">
                <div>
                  <div className="font-bold text-slate-900">Cookies de personalización y favoritos</div>
                  <p className="text-xs text-slate-500 mt-0.5">Recuerdan tu lista de favoritos y filtros recientes en este navegador.</p>
                </div>
                <input
                  type="checkbox"
                  checked={personalizacion}
                  onChange={(e) => setPersonalizacion(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-blue-600 cursor-pointer shrink-0"
                />
              </label>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-5 py-3.5 flex flex-col sm:flex-row sm:justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => savePrefs(false, false)}>
                Rechazar opcionales
              </Button>
              <Button variant="primary" size="sm" onClick={() => savePrefs(analitica, personalizacion)}>
                Guardar preferencias
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
