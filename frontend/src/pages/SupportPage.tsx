import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Headphones, ChevronDown, Send, CheckCircle2, MessageSquare, Clock, ShieldCheck, Search } from 'lucide-react'
import { api } from '../lib/api'
import { ticketSoporteSchema } from '../lib/schemas'
import { useStore } from '../context/StoreContext'
import type { EstadoTicket, TicketSoporteResponse } from '../types/api'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { Badge, Button, Card } from '../components/ui/Primitives'

const FAQS = [
  {
    q: '¿Cuánto tarda en llegar mi pedido?',
    a: 'Todos los pedidos confirmados se despachan en 24 a 48 horas hábiles. Puedes ver el estado actualizado en tiempo real desde la sección "Mis Órdenes".',
  },
  {
    q: '¿Cómo solicito una devolución o garantía de 12 meses?',
    a: 'Tienes 30 días calendario para devoluciones y 12 meses de garantía directa. Radica un ticket en el formulario de esta página indicando tu código de orden (ej. ORD-2026...) y te guiaremos paso a paso.',
  },
  {
    q: '¿Qué pasa si cancelo una orden antes del envío?',
    a: 'El sistema restaura automáticamente el stock del inventario y actualiza el historial de auditoría de tu orden como CANCELADA.',
  },
  {
    q: '¿Los precios publicados ya incluyen IVA?',
    a: 'Sí. En el carrito y en el checkout verás el desglose claro de Subtotal, IVA (16%) y Total final sin cargos ocultos.',
  },
  {
    q: '¿Puedo agregar productos al carrito sin iniciar sesión?',
    a: '¡Sí! Puedes armar tu carrito como invitado y al iniciar sesión o crear cuenta tus artículos se fusionan automáticamente con tu carrito personal.',
  },
]

const CATEGORIAS_SOPORTE = [
  'Envíos y Entregas',
  'Garantía y Devoluciones',
  'Consulta sobre Producto',
  'Pagos y Facturación',
  'Mi Cuenta y Acceso',
]

const TICKET_BADGE: Record<EstadoTicket, 'amber' | 'blue' | 'green' | 'slate'> = {
  ABIERTO: 'amber',
  EN_PROCESO: 'blue',
  RESUELTO: 'green',
  CERRADO: 'slate',
}

export function SupportPage() {
  const { user, notify } = useStore()
  const [faqQuery, setFaqQuery] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  const [nombreContacto, setNombreContacto] = useState(user?.nombreCompleto ?? '')
  const [correoContacto, setCorreoContacto] = useState(user?.correo ?? '')
  const [categoriaSoporte, setCategoriaSoporte] = useState(CATEGORIAS_SOPORTE[0])
  const [codigoOrdenRef, setCodigoOrdenRef] = useState('')
  const [asunto, setAsunto] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [createdTicket, setCreatedTicket] = useState<TicketSoporteResponse | null>(null)
  const [misTickets, setMisTickets] = useState<TicketSoporteResponse[]>([])

  useEffect(() => {
    if (user) {
      setNombreContacto((prev) => prev || user.nombreCompleto)
      setCorreoContacto((prev) => prev || user.correo)
      api.getMisTicketsSoporte().then(setMisTickets).catch(() => {})
    }
  }, [user])

  const filteredFaqs = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(faqQuery.trim().toLowerCase()) ||
      f.a.toLowerCase().includes(faqQuery.trim().toLowerCase())
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    const parsed = ticketSoporteSchema.safeParse({
      nombreContacto,
      correoContacto,
      categoriaSoporte,
      codigoOrdenRef: codigoOrdenRef || undefined,
      asunto,
      mensaje,
    })
    if (!parsed.success) {
      const errs: Record<string, string> = {}
      parsed.error.issues.forEach((i) => { errs[String(i.path[0])] = i.message })
      setErrors(errs)
      return
    }

    setSubmitting(true)
    try {
      const res = await api.crearTicketSoporte(parsed.data)
      setCreatedTicket(res)
      setAsunto('')
      setMensaje('')
      setCodigoOrdenRef('')
      notify(`Ticket ${res.codigoTicket} radicado correctamente.`)
      if (user) {
        api.getMisTicketsSoporte().then(setMisTickets).catch(() => {})
      }
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'No pudimos radicar el ticket.', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 w-full overflow-x-hidden">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-8">
        {/* Encabezado Centro de Ayuda */}
        <section className="mb-6 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-blue-700 p-5 sm:p-8 text-white">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100 mb-2">
                <Headphones className="h-3.5 w-3.5" /> CENTRO DE AYUDA NEXOSHOP
              </span>
              <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight">¿En qué podemos ayudarte hoy?</h1>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-200">
                Resuelve tus dudas al instante con nuestras preguntas frecuentes o radica un ticket directo con nuestro equipo de soporte.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-300" />
                <span>Respuesta &lt; 24h</span>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2.5 flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                <span>Garantía 12 meses</span>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Columna Izquierda: FAQ + Mis Tickets */}
          <div className="lg:col-span-6 flex flex-col gap-5">
            <Card className="p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mb-3">Preguntas Frecuentes (FAQ)</h2>
              <div className="relative mb-4">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="search"
                  value={faqQuery}
                  onChange={(e) => setFaqQuery(e.target.value)}
                  placeholder="Buscar duda (envío, garantía, devolución...)"
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col divide-y divide-slate-200 border-t border-slate-200">
                {filteredFaqs.length === 0 ? (
                  <p className="py-4 text-xs text-slate-500">No encontramos coincidencias. Usa el formulario para escribirnos directamente.</p>
                ) : (
                  filteredFaqs.map((item, idx) => {
                    const isOpen = openFaq === idx
                    return (
                      <div key={item.q} className="py-3">
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between gap-3 text-left font-bold text-sm text-slate-900 cursor-pointer"
                        >
                          <span>{item.q}</span>
                          <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
                        </button>
                        {isOpen && <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">{item.a}</p>}
                      </div>
                    )
                  })
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-3 text-xs">
                <Link to="/devoluciones" className="font-semibold text-blue-600 hover:underline">Política de Devoluciones →</Link>
                <Link to="/terminos" className="font-semibold text-blue-600 hover:underline">Términos y Condiciones →</Link>
              </div>
            </Card>

            {/* Historial de tickets si el cliente inició sesión */}
            {user && (
              <Card className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-blue-600" /> Mis Tickets de Soporte
                  </h2>
                  <Badge variant="blue">{misTickets.length}</Badge>
                </div>
                {misTickets.length === 0 ? (
                  <p className="text-xs text-slate-500">Aún no tienes tickets radicados con tu cuenta.</p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {misTickets.map((t) => (
                      <div key={t.idTicket} className="rounded-xl border border-slate-200 p-3.5 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <span className="font-extrabold text-slate-900">{t.codigoTicket}</span>
                          <Badge variant={TICKET_BADGE[t.estado]}>{t.estado}</Badge>
                        </div>
                        <div className="font-bold text-slate-800">{t.asunto}</div>
                        <p className="text-slate-500 mt-1">{t.mensaje}</p>
                        {t.respuestaAdmin && (
                          <div className="mt-2.5 rounded-lg bg-blue-50 border border-blue-200 p-2.5 text-blue-900">
                            <strong>Respuesta de Soporte:</strong> {t.respuestaAdmin}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Columna Derecha: Formulario de Radicación de Ticket */}
          <Card className="lg:col-span-6 p-4 sm:p-6">
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900">Crear Ticket de Soporte</h2>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              Completa el formulario y recibirás un número de radicado inmediato para hacer seguimiento.
            </p>

            {createdTicket && (
              <div role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs sm:text-sm text-emerald-900">
                <div className="flex items-center gap-2 font-extrabold text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  ¡Ticket radicado: {createdTicket.codigoTicket}!
                </div>
                <p className="mt-1 text-xs text-emerald-700">
                  Hemos registrado tu solicitud bajo la categoría <strong>{createdTicket.categoriaSoporte}</strong>. Te responderemos pronto al correo <strong>{createdTicket.correoContacto}</strong>.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sop-nombre" className="text-xs font-semibold text-slate-700">Nombre completo *</label>
                  <input
                    id="sop-nombre"
                    value={nombreContacto}
                    onChange={(e) => setNombreContacto(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  {errors.nombreContacto && <p className="mt-1 text-xs font-semibold text-red-600">{errors.nombreContacto}</p>}
                </div>
                <div>
                  <label htmlFor="sop-correo" className="text-xs font-semibold text-slate-700">Correo electrónico *</label>
                  <input
                    id="sop-correo"
                    type="email"
                    value={correoContacto}
                    onChange={(e) => setCorreoContacto(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  {errors.correoContacto && <p className="mt-1 text-xs font-semibold text-red-600">{errors.correoContacto}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sop-cat" className="text-xs font-semibold text-slate-700">Motivo de consulta *</label>
                  <select
                    id="sop-cat"
                    value={categoriaSoporte}
                    onChange={(e) => setCategoriaSoporte(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  >
                    {CATEGORIAS_SOPORTE.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="sop-orden" className="text-xs font-semibold text-slate-700">Código de orden (opcional)</label>
                  <input
                    id="sop-orden"
                    value={codigoOrdenRef}
                    onChange={(e) => setCodigoOrdenRef(e.target.value)}
                    placeholder="Ej. ORD-20261221-..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sop-asunto" className="text-xs font-semibold text-slate-700">Asunto *</label>
                <input
                  id="sop-asunto"
                  value={asunto}
                  onChange={(e) => setAsunto(e.target.value)}
                  placeholder="Resume brevemente tu solicitud"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
                {errors.asunto && <p className="mt-1 text-xs font-semibold text-red-600">{errors.asunto}</p>}
              </div>

              <div>
                <label htmlFor="sop-mensaje" className="text-xs font-semibold text-slate-700">Mensaje detallado *</label>
                <textarea
                  id="sop-mensaje"
                  rows={4}
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  placeholder="Cuéntanos todos los detalles para ayudarte más rápido..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
                {errors.mensaje && <p className="mt-1 text-xs font-semibold text-red-600">{errors.mensaje}</p>}
              </div>

              <Button type="submit" variant="primary" size="lg" disabled={submitting} className="w-full mt-1">
                <Send className="h-4 w-4" />
                {submitting ? 'Enviando ticket...' : 'Enviar solicitud de soporte'}
              </Button>
            </form>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}
