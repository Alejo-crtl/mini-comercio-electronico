import React, { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Eye, EyeOff, ArrowRight } from 'lucide-react'
import { api } from '../lib/api'
import { loginSchema, registerSchema } from '../lib/schemas'
import { useStore } from '../context/StoreContext'
import { Button, Card } from '../components/ui/Primitives'

export function LoginRegisterPage() {
  const { loginSuccess, notify } = useStore()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirect = searchParams.get('redirect')

  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  // Form state
  const [correo, setCorreo] = useState('')
  const [password, setPassword] = useState('')
  const [confirmarPassword, setConfirmarPassword] = useState('')
  const [nombreCompleto, setNombreCompleto] = useState('')
  const [telefono, setTelefono] = useState('')
  const [direccionLinea, setDireccionLinea] = useState('')
  const [ciudad, setCiudad] = useState('')
  const [codigoPostal, setCodigoPostal] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setApiError(null)
    setFieldErrors({})

    if (tab === 'login') {
      const parsed = loginSchema.safeParse({ correo, password })
      if (!parsed.success) {
        const errs: Record<string, string> = {}
        parsed.error.issues.forEach((i) => { errs[String(i.path[0])] = i.message })
        setFieldErrors(errs)
        return
      }
      setLoading(true)
      try {
        const auth = await api.login(parsed.data)
        await loginSuccess(auth)
        notify(`Bienvenido, ${auth.nombreCompleto}`)
        if (auth.rol === 'ADMIN') navigate('/admin')
        else navigate(redirect || '/')
      } catch (err: unknown) {
        setApiError(err instanceof Error ? err.message : 'Error al iniciar sesión.')
      } finally {
        setLoading(false)
      }
      return
    }

    const parsed = registerSchema.safeParse({
      nombreCompleto, correo, password, confirmarPassword, telefono, direccionLinea, ciudad, codigoPostal,
    })
    if (!parsed.success) {
      const errs: Record<string, string> = {}
      parsed.error.issues.forEach((i) => { errs[String(i.path[0])] = i.message })
      setFieldErrors(errs)
      return
    }
    setLoading(true)
    try {
      const { confirmarPassword: _, ...payload } = parsed.data
      const auth = await api.register(payload)
      await loginSuccess(auth)
      notify(`Cuenta creada. ¡Bienvenido, ${auth.nombreCompleto}!`)
      navigate(redirect || '/')
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Error al registrar cuenta.')
    } finally {
      setLoading(false)
    }
  }

  const strength = password.length === 0 ? 0 : password.length < 8 ? 1 : /[A-Z]/.test(password) && /\d/.test(password) ? 3 : 2

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-slate-900 via-blue-950 to-blue-600 p-14 text-white">
        <Link to="/" className="flex items-center gap-2.5 font-extrabold text-xl">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">N</span>
          NexoShop
        </Link>
        <div className="max-w-md">
          <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100 mb-4">
            ✦ ACCESO SEGURO · RBAC CLIENTE / ADMIN
          </span>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Tu tienda virtual rápida, clara y siempre sincronizada.
          </h1>
          <p className="mt-4 text-sm text-slate-200 leading-relaxed">
            Mantén tu carrito guardado entre sesiones, confirma órdenes con precios congelados y consulta el seguimiento de tus pedidos en tiempo real.
          </p>
        </div>
        <p className="text-xs text-slate-300">© 2026 NexoShop — Mini Comercio Electrónico · Contraseñas cifradas con BCrypt</p>
      </div>

      {/* Right Auth Card */}
      <div className="flex items-center justify-center bg-slate-50 p-6">
        <Card className="w-full max-w-md p-7">
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 mb-6 text-sm font-bold">
            <button
              type="button"
              onClick={() => { setTab('login'); setFieldErrors({}); setApiError(null) }}
              className={`rounded-lg py-2 cursor-pointer ${tab === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => { setTab('register'); setFieldErrors({}); setApiError(null) }}
              className={`rounded-lg py-2 cursor-pointer ${tab === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
            >
              Crear cuenta
            </button>
          </div>

          <h2 className="text-xl font-extrabold text-slate-900">
            {tab === 'login' ? 'Bienvenido de nuevo' : 'Crea tu cuenta en NexoShop'}
          </h2>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            {tab === 'login' ? 'Ingresa tus credenciales para continuar.' : 'Regístrate para confirmar órdenes y ver tu historial.'}
          </p>

          {apiError && (
            <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
            {tab === 'register' && (
              <div>
                <label htmlFor="nombreCompleto" className="text-xs font-semibold text-slate-700">Nombre completo *</label>
                <input
                  id="nombreCompleto"
                  value={nombreCompleto}
                  onChange={(e) => setNombreCompleto(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
                {fieldErrors.nombreCompleto && <p className="mt-1 text-xs font-semibold text-red-600">{fieldErrors.nombreCompleto}</p>}
              </div>
            )}

            <div>
              <label htmlFor="correo" className="text-xs font-semibold text-slate-700">Correo electrónico *</label>
              <input
                id="correo"
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="nombre@dominio.com"
                className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
                  fieldErrors.correo ? 'border-red-500 bg-red-50/40' : 'border-slate-300 focus:border-blue-600'
                }`}
              />
              {fieldErrors.correo && <p className="mt-1 text-xs font-semibold text-red-600">{fieldErrors.correo}</p>}
            </div>

            <div>
              <label htmlFor="password" className="text-xs font-semibold text-slate-700">Contraseña *</label>
              <div className="relative mt-1">
                <input
                  id="password"
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 pr-10 text-sm focus:outline-none ${
                    fieldErrors.password ? 'border-red-500 bg-red-50/40' : 'border-slate-300 focus:border-blue-600'
                  }`}
                />
                <button
                  type="button"
                  aria-label="Mostrar u ocultar contraseña"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {tab === 'register' && (
                <div className="mt-1.5 flex gap-1">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className={`h-1 flex-1 rounded-full ${strength >= n ? (strength === 3 ? 'bg-emerald-500' : 'bg-amber-500') : 'bg-slate-200'}`} />
                  ))}
                </div>
              )}
              {fieldErrors.password && <p className="mt-1 text-xs font-semibold text-red-600">{fieldErrors.password}</p>}
            </div>

            {tab === 'register' && (
              <>
                <div>
                  <label htmlFor="confirmarPassword" className="text-xs font-semibold text-slate-700">Confirmar contraseña *</label>
                  <input
                    id="confirmarPassword"
                    type="password"
                    value={confirmarPassword}
                    onChange={(e) => setConfirmarPassword(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  {fieldErrors.confirmarPassword && <p className="mt-1 text-xs font-semibold text-red-600">{fieldErrors.confirmarPassword}</p>}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="telefono" className="text-xs font-semibold text-slate-700">Teléfono</label>
                    <input id="telefono" value={telefono} onChange={(e) => setTelefono(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="ciudad" className="text-xs font-semibold text-slate-700">Ciudad</label>
                    <input id="ciudad" value={ciudad} onChange={(e) => setCiudad(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label htmlFor="direccionLinea" className="text-xs font-semibold text-slate-700">Dirección de envío</label>
                    <input id="direccionLinea" value={direccionLinea} onChange={(e) => setDireccionLinea(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label htmlFor="codigoPostal" className="text-xs font-semibold text-slate-700">C.P.</label>
                    <input id="codigoPostal" value={codigoPostal} onChange={(e) => setCodigoPostal(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>
              </>
            )}

            <Button type="submit" variant="primary" size="lg" disabled={loading} className="w-full mt-2">
              {loading ? 'Procesando...' : tab === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
