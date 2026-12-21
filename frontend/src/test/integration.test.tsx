import { describe, it, expect, vi, beforeEach } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { StoreProvider } from '../context/StoreContext'
import { AppRoutes } from '../App'
import { api } from '../lib/api'
import { loginSchema, registerSchema, productoSchema, checkoutManualDirSchema } from '../lib/schemas'
import type { CarritoResponse, CategoriaResponse, InventarioKpiResponse, OrdenResponse, ProductoResponse } from '../types/api'

vi.mock('../lib/api', () => ({
  api: {
    login: vi.fn(),
    register: vi.fn(),
    getPerfil: vi.fn(),
    updatePerfil: vi.fn(),
    getDirecciones: vi.fn(),
    createDireccion: vi.fn(),
    getClientesAdmin: vi.fn(),
    getCategorias: vi.fn(),
    getCategoriasAdmin: vi.fn(),
    crearCategoria: vi.fn(),
    editarCategoria: vi.fn(),
    cambiarEstadoCategoria: vi.fn(),
    getProductos: vi.fn(),
    getProductoDetalle: vi.fn(),
    getProductosAdmin: vi.fn(),
    getInventarioKpis: vi.fn(),
    crearProducto: vi.fn(),
    editarProducto: vi.fn(),
    desactivarProducto: vi.fn(),
    activarProducto: vi.fn(),
    getCarrito: vi.fn(),
    agregarAlCarrito: vi.fn(),
    actualizarItemCarrito: vi.fn(),
    eliminarItemCarrito: vi.fn(),
    vaciarCarrito: vi.fn(),
    fusionarCarrito: vi.fn(),
    checkout: vi.fn(),
    getMisOrdenes: vi.fn(),
    getOrdenDetalle: vi.fn(),
    getOrdenesAdmin: vi.fn(),
    cambiarEstadoOrden: vi.fn(),
    crearTicketSoporte: vi.fn(),
    getMisTicketsSoporte: vi.fn(),
    getTicketsAdmin: vi.fn(),
    actualizarTicketAdmin: vi.fn(),
  },
}))

const mockCategorias: CategoriaResponse[] = [
  { idCategoria: 1, nombre: 'Audio', slug: 'audio', activa: true, productosActivos: 1 },
  { idCategoria: 2, nombre: 'Accesorios', slug: 'accesorios', activa: true, productosActivos: 1 },
]

const mockProductos: ProductoResponse[] = [
  {
    idProducto: 1,
    idCategoria: 1,
    categoriaNombre: 'Audio',
    sku: 'AUD-SP-001',
    nombre: 'Auriculares Inalámbricos Studio Pro',
    descripcion: 'Cancelación activa de ruido híbrida.',
    precio: 189.0,
    stock: 3,
    estadoStock: 'STOCK_BAJO',
    imagenUrl: '/images/auriculares-studio-pro.png',
    activo: true,
    fechaCreacion: '2026-12-01T10:00:00',
  },
  {
    idProducto: 2,
    idCategoria: 2,
    categoriaNombre: 'Accesorios',
    sku: 'ACC-MU-016',
    nombre: 'Mochila Urbana Impermeable 16"',
    descripcion: 'Poliéster balístico 900D.',
    precio: 85.0,
    stock: 0,
    estadoStock: 'AGOTADO',
    imagenUrl: '/images/mochila-urbana-16.png',
    activo: true,
    fechaCreacion: '2026-12-01T10:00:00',
  },
]

const mockCarritoConItem: CarritoResponse = {
  idCarrito: 10,
  totalUnidades: 2,
  subtotal: 378.0,
  impuestos: 60.48,
  total: 438.48,
  listoParaCheckout: true,
  items: [
    {
      idItemCarrito: 100,
      idProducto: 1,
      sku: 'AUD-SP-001',
      nombreProducto: 'Auriculares Inalámbricos Studio Pro',
      precioUnitario: 189.0,
      cantidad: 2,
      stockDisponible: 14,
      subtotal: 378.0,
      alertaStock: false,
    },
  ],
}

function renderAt(initialEntries: string[]) {
  return render(
    <StoreProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes />
      </MemoryRouter>
    </StoreProvider>
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  vi.mocked(api.getCategorias).mockResolvedValue(mockCategorias)
  vi.mocked(api.getCategoriasAdmin).mockResolvedValue(mockCategorias)
  vi.mocked(api.getMisTicketsSoporte).mockResolvedValue([])
  vi.mocked(api.getTicketsAdmin).mockResolvedValue([])
  vi.mocked(api.getProductos).mockResolvedValue({
    content: mockProductos,
    totalElements: 2,
    totalPages: 1,
    number: 0,
    size: 12,
  })
  vi.mocked(api.getCarrito).mockResolvedValue({
    idCarrito: null,
    totalUnidades: 0,
    subtotal: 0,
    impuestos: 0,
    total: 0,
    listoParaCheckout: false,
    items: [],
  })
})

describe('Pruebas Unitarias de Esquemas Zod (Validaciones)', () => {
  it('Valida reglas de negocio RN-01, RN-02, RN-03 en esquemas Zod', () => {
    expect(loginSchema.safeParse({ correo: 'malo', password: '' }).success).toBe(false)
    expect(loginSchema.safeParse({ correo: 'ok@dominio.com', password: '123' }).success).toBe(true)

    expect(
      registerSchema.safeParse({
        nombreCompleto: 'Ana Torres',
        correo: 'ana@correo.com',
        password: 'Password123',
        confirmarPassword: 'Password123',
        aceptaTerminos: true,
      }).success
    ).toBe(true)

    expect(
      productoSchema.safeParse({
        idCategoria: 1,
        sku: 'TST-001',
        nombre: 'Producto Test',
        precio: 0,
        stock: 5,
      }).success
    ).toBe(false)

    expect(
      productoSchema.safeParse({
        idCategoria: 1,
        sku: 'TST-001',
        nombre: 'Producto Test',
        precio: 50,
        stock: -1,
      }).success
    ).toBe(false)

    expect(checkoutManualDirSchema.safeParse({ direccionEntregaManual: 'Corta' }).success).toBe(false)
    expect(checkoutManualDirSchema.safeParse({ direccionEntregaManual: 'Calle 45 #12-30, Bogotá' }).success).toBe(true)
  })
})

describe('Pruebas de Integración — Mini Comercio Electrónico (Sprint 3)', () => {
  it('1. Carga el catálogo desde la API, bloquea productos agotados y agrega disponible al carrito visitante', async () => {
    const user = userEvent.setup()
    renderAt(['/'])

    expect(await screen.findByText('Auriculares Inalámbricos Studio Pro')).toBeInTheDocument()
    expect(screen.getByText('Mochila Urbana Impermeable 16"')).toBeInTheDocument()

    expect(screen.getByRole('button', { name: /Sin existencias/i })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /Agregar al carrito/i }))
    expect(screen.getByRole('button', { name: /Ver carrito de compras/i })).toHaveTextContent('1')
  })

  it('2. Filtro de rango de precio NO recarga al escribir, valida mín > máx y solo consulta al pulsar Aplicar rango', async () => {
    const user = userEvent.setup()
    renderAt(['/'])

    expect(await screen.findByText('Auriculares Inalámbricos Studio Pro')).toBeInTheDocument()
    expect(api.getProductos).toHaveBeenCalledTimes(1)

    const minInput = screen.getByLabelText(/Precio mínimo/i)
    const maxInput = screen.getByLabelText(/Precio máximo/i)

    // Escribir o pulsar sugerencias rápidas en rango de precio NO debe disparar recargas automáticas
    await user.click(screen.getByRole('button', { name: /\$80 – \$180/i }))
    expect(minInput).toHaveValue('80')
    expect(maxInput).toHaveValue('180')
    expect(api.getProductos).toHaveBeenCalledTimes(1)

    await user.clear(minInput)
    await user.type(minInput, '200')
    await user.clear(maxInput)
    await user.type(maxInput, '100')
    expect(api.getProductos).toHaveBeenCalledTimes(1)

    // Al aplicar con min > max muestra error inline y no consulta API
    await user.click(screen.getByRole('button', { name: /Aplicar rango/i }))
    expect(await screen.findByText(/El precio mínimo no puede ser mayor que el máximo/i)).toBeInTheDocument()
    expect(api.getProductos).toHaveBeenCalledTimes(1)

    // Corregir a rango válido y aplicar -> ahora sí llama a la API una sola vez con precioMin y precioMax
    await user.clear(minInput)
    await user.type(minInput, '50')
    await user.clear(maxInput)
    await user.type(maxInput, '200')
    await user.click(screen.getByRole('button', { name: /Aplicar rango/i }))

    await waitFor(() => {
      expect(api.getProductos).toHaveBeenCalledTimes(2)
      expect(api.getProductos).toHaveBeenLastCalledWith(
        expect.objectContaining({ precioMin: 50, precioMax: 200 })
      )
    })
    expect(await screen.findByText(/Precio: \$50–\$200/i)).toBeInTheDocument()
  })

  it('3. Permite filtrar por categoría desde el sidebar y limpiar filtros', async () => {
    const user = userEvent.setup()
    renderAt(['/'])

    expect(await screen.findByText('Auriculares Inalámbricos Studio Pro')).toBeInTheDocument()
    const audioBtns = screen.getAllByRole('button', { name: /Audio/i })
    await user.click(audioBtns[0])

    await waitFor(() => {
      expect(api.getProductos).toHaveBeenLastCalledWith(expect.objectContaining({ idCategoria: 1 }))
    })
  })

  it('4. Valida correo inválido con Zod en Login antes de llamar a la API y autentica exitosamente', async () => {
    const user = userEvent.setup()
    vi.mocked(api.login).mockResolvedValue({
      token: 'fake-jwt-token',
      tipo: 'Bearer',
      idCliente: 2,
      nombreCompleto: 'Sofía Mendoza',
      correo: 'sofia@correo.com',
      rol: 'CLIENTE',
    })

    renderAt(['/login'])

    await user.type(screen.getByLabelText(/Correo electrónico/i), 'correo-invalido')
    await user.type(screen.getByLabelText(/Contraseña \*/i), 'Cliente1234!')
    const loginBtns = screen.getAllByRole('button', { name: /Iniciar sesión/i })
    await user.click(loginBtns[loginBtns.length - 1])

    expect(await screen.findByText(/Ingresa un correo electrónico válido/i)).toBeInTheDocument()
    expect(api.login).not.toHaveBeenCalled()

    await user.clear(screen.getByLabelText(/Correo electrónico/i))
    await user.type(screen.getByLabelText(/Correo electrónico/i), 'sofia@correo.com')
    await user.click(loginBtns[loginBtns.length - 1])

    await waitFor(() => {
      expect(api.login).toHaveBeenCalledWith({ correo: 'sofia@correo.com', password: 'Cliente1234!' })
    })
  })

  it('5. Valida contraseñas no coincidentes con Zod en el formulario de Registro', async () => {
    const user = userEvent.setup()
    renderAt(['/login'])

    await user.click(screen.getByRole('button', { name: /Crear cuenta/i }))
    await user.type(screen.getByLabelText(/Nombre completo/i), 'Juan Pérez')
    await user.type(screen.getByLabelText(/Correo electrónico/i), 'juan@correo.com')
    await user.type(screen.getByLabelText(/^Contraseña \*/i), 'ClaveSegura123')
    await user.type(screen.getByLabelText(/Confirmar contraseña/i), 'OtraClave456')

    const submitButtons = screen.getAllByRole('button', { name: /Crear cuenta/i })
    await user.click(submitButtons[submitButtons.length - 1])

    expect(await screen.findByText(/Las contraseñas no coinciden/i)).toBeInTheDocument()
    expect(api.register).not.toHaveBeenCalled()
  })

  it('6. Detalle de producto (PDP) limita el selector al stock máximo y agrega cantidad seleccionada', async () => {
    const user = userEvent.setup()
    vi.mocked(api.getProductoDetalle).mockResolvedValue(mockProductos[0]) // stock = 3

    renderAt(['/productos/1'])
    expect(await screen.findByRole('heading', { name: 'Auriculares Inalámbricos Studio Pro' })).toBeInTheDocument()

    const plusBtn = screen.getByRole('button', { name: '+' })
    await user.click(plusBtn) // 2
    await user.click(plusBtn) // 3
    expect(plusBtn).toBeDisabled()

    await user.click(screen.getByRole('button', { name: /Agregar al carrito/i }))
    expect(screen.getByRole('button', { name: /Ver carrito de compras/i })).toHaveTextContent('3')
  })

  it('7. Carrito muestra subtotal, IVA 16%, total y permite eliminar ítems', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      'nexoshop_auth',
      JSON.stringify({
        token: 'jwt-cli',
        tipo: 'Bearer',
        idCliente: 2,
        nombreCompleto: 'Sofía Mendoza',
        correo: 'sofia@correo.com',
        rol: 'CLIENTE',
      })
    )
    vi.mocked(api.getCarrito).mockResolvedValue(mockCarritoConItem)
    vi.mocked(api.eliminarItemCarrito).mockResolvedValue({
      idCarrito: 10,
      totalUnidades: 0,
      subtotal: 0,
      impuestos: 0,
      total: 0,
      listoParaCheckout: false,
      items: [],
    })

    renderAt(['/carrito'])

    expect(await screen.findByText('Auriculares Inalámbricos Studio Pro')).toBeInTheDocument()
    expect(screen.getByText('$60.48')).toBeInTheDocument()
    expect(screen.getByText('$438.48')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Eliminar Auriculares Inalámbricos Studio Pro/i }))
    expect(await screen.findByText(/Tu carrito está vacío/i)).toBeInTheDocument()
  })

  it('8. Confirma una orden en Checkout y muestra el comprobante ORD-2026-0001 en estado PENDIENTE', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      'nexoshop_auth',
      JSON.stringify({
        token: 'jwt-cli',
        tipo: 'Bearer',
        idCliente: 2,
        nombreCompleto: 'Sofía Mendoza',
        correo: 'sofia@correo.com',
        rol: 'CLIENTE',
      })
    )
    vi.mocked(api.getCarrito).mockResolvedValue(mockCarritoConItem)
    vi.mocked(api.getDirecciones).mockResolvedValue([
      {
        idDireccion: 1,
        etiqueta: 'Casa Principal',
        direccionLinea: 'Av. Reforma 245',
        ciudad: 'Bogotá',
        codigoPostal: '110111',
        esPrincipal: true,
      },
    ])
    const ordenCreada: OrdenResponse = {
      idOrden: 1,
      codigoOrden: 'ORD-2026-0001',
      idCliente: 2,
      clienteNombre: 'Sofía Mendoza',
      clienteCorreo: 'sofia@correo.com',
      fechaOrden: '2026-12-14T16:00:00',
      estadoActual: 'PENDIENTE',
      direccionEntrega: 'Av. Reforma 245, Bogotá (110111)',
      subtotal: 378.0,
      impuestos: 60.48,
      total: 438.48,
      items: [],
      historial: [],
    }
    vi.mocked(api.checkout).mockResolvedValue(ordenCreada)

    renderAt(['/checkout'])

    expect(await screen.findByText('Casa Principal')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Confirmar orden ahora/i }))

    expect(await screen.findByText(/Orden #ORD-2026-0001/i)).toBeInTheDocument()
    expect(screen.getByText('PENDIENTE')).toBeInTheDocument()
    expect(api.checkout).toHaveBeenCalledWith({ idDireccion: 1 })
  })

  it('9. Protege /admin con RBAC y valida formulario CRUD de productos con Zod en el Sheet', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      'nexoshop_auth',
      JSON.stringify({
        token: 'jwt-cli',
        tipo: 'Bearer',
        idCliente: 2,
        nombreCompleto: 'Sofía Mendoza',
        correo: 'sofia@correo.com',
        rol: 'CLIENTE',
      })
    )
    const { unmount } = renderAt(['/admin'])
    expect(await screen.findByText(/Tecnología esencial diseñada/i)).toBeInTheDocument()
    unmount()

    localStorage.setItem(
      'nexoshop_auth',
      JSON.stringify({
        token: 'jwt-adm',
        tipo: 'Bearer',
        idCliente: 1,
        nombreCompleto: 'Carlos Vega',
        correo: 'admin@nexoshop.com',
        rol: 'ADMIN',
      })
    )
    const mockKpis: InventarioKpiResponse = {
      totalProductos: 2,
      activos: 2,
      inactivos: 0,
      stockBajo: 1,
      agotados: 1,
      unidadesTotales: 3,
      valorInventario: 567,
    }
    vi.mocked(api.getProductosAdmin).mockResolvedValue({
      content: mockProductos,
      totalElements: 2,
      totalPages: 1,
      number: 0,
      size: 20,
    })
    vi.mocked(api.getInventarioKpis).mockResolvedValue(mockKpis)

    renderAt(['/admin'])
    expect(await screen.findByText('Gestión de Productos e Inventario')).toBeInTheDocument()
    expect(await screen.findByText('$567.00')).toBeInTheDocument()

    // Abrir Sheet de Nuevo Producto y verificar validación Zod de campos vacíos / precio <= 0
    await user.click(screen.getByRole('button', { name: /Nuevo producto/i }))
    await user.click(screen.getByRole('button', { name: /Guardar producto/i }))

    expect(await screen.findByText(/El precio unitario debe ser estrictamente mayor a 0.00/i)).toBeInTheDocument()
    expect(api.crearProducto).not.toHaveBeenCalled()
  })

  it('10. Muestra el banner de Cookies, guarda consentimiento y navega a Términos y Condiciones', async () => {
    const user = userEvent.setup()
    renderAt(['/terminos'])

    expect(await screen.findByRole('heading', { name: /Términos y Condiciones de Uso y Compra/i })).toBeInTheDocument()
    expect(screen.getByText(/Tu privacidad y uso de cookies/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Aceptar todas/i }))
    await waitFor(() => {
      expect(screen.queryByText(/Tu privacidad y uso de cookies/i)).not.toBeInTheDocument()
    })
    expect(localStorage.getItem('nexoshop_cookie_consent')).toContain('"analitica":true')
  })

  it('11. Centro de Soporte valida con Zod y radica un ticket devolviendo código TKT', async () => {
    const user = userEvent.setup()
    vi.mocked(api.crearTicketSoporte).mockResolvedValue({
      idTicket: 1,
      codigoTicket: 'TKT-20261221-AB12CD',
      nombreContacto: 'Laura Díaz',
      correoContacto: 'laura@correo.com',
      categoriaSoporte: 'Envíos y Entregas',
      codigoOrdenRef: null,
      asunto: 'Consulta sobre rastreo',
      mensaje: 'Quisiera conocer el estado del despacho de mi pedido.',
      estado: 'ABIERTO',
      respuestaAdmin: null,
      fechaCreacion: '2026-12-21T18:00:00',
      fechaActualizacion: '2026-12-21T18:00:00',
    })

    renderAt(['/soporte'])
    expect(await screen.findByText(/¿En qué podemos ayudarte hoy?/i)).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Nombre completo/i), 'Laura Díaz')
    await user.type(screen.getByLabelText(/Correo electrónico/i), 'laura@correo.com')
    await user.type(screen.getByLabelText(/Asunto/i), 'Consulta sobre rastreo')
    await user.type(screen.getByLabelText(/Mensaje detallado/i), 'Quisiera conocer el estado del despacho de mi pedido.')
    await user.click(screen.getByRole('button', { name: /Enviar solicitud de soporte/i }))

    expect(await screen.findByText(/¡Ticket radicado: TKT-20261221-AB12CD!/i)).toBeInTheDocument()
    expect(api.crearTicketSoporte).toHaveBeenCalledTimes(1)
  })

  it('12. Panel Admin permite gestionar y crear nuevas categorías desde la pestaña Categorías', async () => {
    const user = userEvent.setup()
    localStorage.setItem(
      'nexoshop_auth',
      JSON.stringify({
        token: 'jwt-adm',
        tipo: 'Bearer',
        idCliente: 1,
        nombreCompleto: 'Carlos Vega',
        correo: 'admin@nexoshop.com',
        rol: 'ADMIN',
      })
    )
    vi.mocked(api.getProductosAdmin).mockResolvedValue({
      content: mockProductos,
      totalElements: 2,
      totalPages: 1,
      number: 0,
      size: 20,
    })
    vi.mocked(api.getInventarioKpis).mockResolvedValue({
      totalProductos: 2,
      activos: 2,
      inactivos: 0,
      stockBajo: 1,
      agotados: 1,
      unidadesTotales: 3,
      valorInventario: 567,
    })
    vi.mocked(api.crearCategoria).mockResolvedValue({
      idCategoria: 7,
      nombre: 'Gaming Pro',
      slug: 'gaming-pro',
      activa: true,
      productosActivos: 0,
    })

    renderAt(['/admin'])
    await user.click(await screen.findByRole('button', { name: /Categorías/i }))
    expect(await screen.findByText('Gestión de Categorías')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Nueva categoría/i }))
    await user.type(screen.getByLabelText(/Nombre de la categoría/i), 'Gaming Pro')
    await user.click(screen.getByRole('button', { name: /Guardar categoría/i }))

    await waitFor(() => {
      expect(api.crearCategoria).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'Gaming Pro', activa: true }))
    })
  })
})
