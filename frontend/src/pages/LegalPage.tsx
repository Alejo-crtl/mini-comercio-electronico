import { Link } from 'react-router-dom'
import { ShieldCheck, FileText, Cookie, RotateCcw, ArrowLeft } from 'lucide-react'
import { Navbar } from '../components/Navbar'
import { Footer } from '../components/Footer'
import { openCookieSettings } from '../components/CookieBanner'
import { Button, Card } from '../components/ui/Primitives'

export type LegalTopic = 'terminos' | 'privacidad' | 'cookies' | 'devoluciones'

const CONTENT: Record<LegalTopic, {
  title: string
  updated: string
  subtitle: string
  icon: typeof FileText
  sections: { heading: string; body: string[] }[]
}> = {
  terminos: {
    title: 'Términos y Condiciones de Uso y Compra',
    updated: 'Última actualización: Diciembre 2026',
    subtitle: 'Reglas claras que rigen la navegación, creación de cuenta, compra y despacho en NexoShop Pro.',
    icon: FileText,
    sections: [
      {
        heading: '1. Objeto y aceptación',
        body: [
          'El presente documento regula el acceso y uso de la tienda virtual NexoShop Pro (React / Spring Boot / PostgreSQL). Al registrarte o confirmar una orden aceptas íntegramente estos Términos y Condiciones.',
          'NexoShop Pro se reserva el derecho de actualizar este contenido informando la fecha de última revisión en esta misma página.',
        ],
      },
      {
        heading: '2. Precios, impuestos y disponibilidad de stock',
        body: [
          'Todos los precios publicados incluyen IVA (16%) desglosado en el resumen de compra y Checkout. El inventario se valida en tiempo real antes de confirmar la orden.',
          'Al finalizar el Checkout se congela el precio unitario histórico de cada producto en tu orden, garantizando transparencia ante futuros cambios de tarifa.',
        ],
      },
      {
        heading: '3. Proceso de compra, cancelaciones y pagos',
        body: [
          'Las órdenes pasan por los estados PENDIENTE, CONFIRMADA, ENVIADA y ENTREGADA. En caso de cancelación antes del despacho, el stock se reintegra automáticamente al inventario y se emite el reembolso correspondiente.',
          'El cliente es responsable de suministrar una dirección de entrega exacta y completa.',
        ],
      },
      {
        heading: '4. Propiedad intelectual y cuentas de usuario',
        body: [
          'Las credenciales de acceso son personales e intransferibles. Las contraseñas se almacenan cifradas mediante BCrypt y las sesiones se gestionan mediante tokens JWT firmados.',
        ],
      },
    ],
  },
  privacidad: {
    title: 'Política de Privacidad y Tratamiento de Datos',
    updated: 'Última actualización: Diciembre 2026',
    subtitle: 'Cómo recolectamos, protegemos y utilizamos tus datos personales bajo principios de minimización y seguridad.',
    icon: ShieldCheck,
    sections: [
      {
        heading: '1. Datos que recolectamos',
        body: [
          'Recolectamos únicamente la información necesaria para prestar el servicio de comercio electrónico: nombre completo, correo electrónico, teléfono de contacto, direcciones de envío e historial de pedidos y tickets de soporte.',
        ],
      },
      {
        heading: '2. Finalidad del tratamiento',
        body: [
          'Procesar y despachar tus pedidos, enviar notificaciones de estado de orden, atender solicitudes de soporte y garantía, y mantener sincronizado tu carrito entre sesiones.',
          'No vendemos ni cedemos tus datos personales a terceros con fines publicitarios.',
        ],
      },
      {
        heading: '3. Seguridad y derechos del titular (ARCO)',
        body: [
          'Aplicamos cifrado de contraseñas con BCrypt, control de acceso basado en roles (RBAC) y trazabilidad inmutable de cambios de orden.',
          'Puedes solicitar acceso, rectificación o eliminación de tus datos en cualquier momento escribiendo a soporte@nexoshop.com o abriendo un ticket en nuestro Centro de Ayuda.',
        ],
      },
    ],
  },
  cookies: {
    title: 'Política de Cookies',
    updated: 'Última actualización: Diciembre 2026',
    subtitle: 'Transparencia total sobre las cookies y almacenamiento local que utiliza NexoShop Pro.',
    icon: Cookie,
    sections: [
      {
        heading: '1. ¿Qué son las cookies y para qué las usamos?',
        body: [
          'Las cookies y el almacenamiento local del navegador son pequeños archivos que permiten recordar tu carrito de compras, mantener tu sesión iniciada y guardar tus preferencias de visualización.',
        ],
      },
      {
        heading: '2. Tipos de cookies en NexoShop Pro',
        body: [
          '• Esenciales (obligatorias): permiten el funcionamiento del carrito invitado, la autenticación segura y el checkout.',
          '• Analítica y rendimiento (opcional): nos ayudan a optimizar tiempos de respuesta y detectar errores de interfaz.',
          '• Personalización y favoritos (opcional): guardan tus productos favoritos y preferencias recientes en el navegador.',
        ],
      },
      {
        heading: '3. Cómo gestionar o revocar tu consentimiento',
        body: [
          'Puedes modificar tu configuración en cualquier momento usando el botón "Configurar preferencias de cookies" al final de esta página o desde el pie de página.',
        ],
      },
    ],
  },
  devoluciones: {
    title: 'Envíos, Devoluciones y Garantías',
    updated: 'Última actualización: Diciembre 2026',
    subtitle: 'Compra con tranquilidad: despachos en 48h, 30 días para devoluciones y 12 meses de garantía directa.',
    icon: RotateCcw,
    sections: [
      {
        heading: '1. Tiempos y costos de envío',
        body: [
          'Los pedidos confirmados se despachan en un plazo estándar de 24 a 48 horas hábiles. El envío estándar es gratuito en el catálogo activo de NexoShop Pro.',
        ],
      },
      {
        heading: '2. Devoluciones y retracto (30 días)',
        body: [
          'Dispones de 30 días calendario desde la entrega para solicitar cambio o devolución si el producto conserva su empaque y accesorios originales.',
          'Para iniciar una devolución solo debes radicar un ticket en el Centro de Soporte indicando el código de tu orden (ej. ORD-2026...).',
        ],
      },
      {
        heading: '3. Garantía directa de 12 meses',
        body: [
          'Todos nuestros productos electrónicos cuentan con 12 meses de garantía frente a defectos de fabricación. Nuestro equipo técnico evalúa y resuelve tu caso en menos de 72 horas hábiles.',
        ],
      },
    ],
  },
}

export function LegalPage({ topic }: { topic: LegalTopic }) {
  const data = CONTENT[topic]
  const Icon = data.icon

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 w-full overflow-x-hidden">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 py-6 sm:py-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline">
            <ArrowLeft className="h-3.5 w-3.5" /> Volver al catálogo
          </Link>
          <div className="flex flex-wrap gap-1.5 text-xs">
            {(['terminos', 'privacidad', 'cookies', 'devoluciones'] as LegalTopic[]).map((t) => (
              <Link
                key={t}
                to={`/${t}`}
                className={`rounded-full px-2.5 py-1 font-semibold transition-colors ${
                  topic === t ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t === 'terminos' ? 'Términos' : t === 'privacidad' ? 'Privacidad' : t === 'cookies' ? 'Cookies' : 'Devoluciones'}
              </Link>
            ))}
          </div>
        </div>

        <Card className="p-5 sm:p-8">
          <div className="flex items-start gap-3.5 border-b border-slate-200 pb-5 mb-6">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Icon className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">{data.title}</h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">{data.subtitle}</p>
              <span className="mt-2 inline-block text-[11px] font-semibold text-slate-400">{data.updated}</span>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            {data.sections.map((sec) => (
              <section key={sec.heading}>
                <h2 className="text-base font-bold text-slate-900 mb-2">{sec.heading}</h2>
                <div className="flex flex-col gap-2 text-sm text-slate-600 leading-relaxed">
                  {sec.body.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-8 pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              ¿Tienes dudas sobre estas políticas? Nuestro equipo de soporte responde en menos de 24h.
            </p>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              {topic === 'cookies' && (
                <Button variant="outline" size="sm" onClick={openCookieSettings} className="w-full sm:w-auto">
                  <Cookie className="h-4 w-4" /> Configurar cookies
                </Button>
              )}
              <Link to="/soporte" className="w-full sm:w-auto">
                <Button variant="primary" size="sm" className="w-full sm:w-auto">
                  Ir a Soporte al Cliente
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </main>
      <Footer />
    </div>
  )
}
