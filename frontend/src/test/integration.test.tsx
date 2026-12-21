import { describe, it, expect, vi, beforeEach } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { StoreProvider } from '../context/StoreContext'
import { AppRoutes } from '../App'
import { api } from '../lib/api'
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
    stock: 14,
    estadoStock: 'DISPONIBLE',
    imagenUrl: '',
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
    imagenUrl: '',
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

describe('Pruebas de Integración — Mini Comercio Electrónico (Sprint 3)', () => {
  it('1. Carga el catálogo desde la API, bloquea productos agotados y agrega disponible al carrito visitante', async () => {
    const user = userEvent.setup()
    renderAt(['/'])

    expect(await screen.findByText('Auriculares Inalámbricos Studio Pro')).toBeInTheDocument()
    expect(screen.getByText('Mochila Urbana Impermeable 16"')).toBeInTheDocument()

    const sinExistenciasBtn = screen.getByRole('button', { name: /Sin existencias/i })
    expect(sinExistenciasBtn).toBeDisabled()

    const addBtn = screen.getByRole('button', { name: /Agregar al carrito/i })
    await user.click(addBtn)

    // Verifica que el contador del carrito en la navbar subió a 1
    expect(screen.getByRole('button', { name: /Ver carrito de compras/i })).toHaveTextContent('1')
  })

  it('2. Valida correo inválido con Zod en Login antes de llamar a la API y autentica exitosamente', async () => {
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

  it('3. Valida contraseñas no coincidentes con Zod en el formulario de Registro', async () => {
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

  it('4. Muestra el Carrito con subtotal, IVA 16% y total estimado para un cliente autenticado', async () => {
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

    renderAt(['/carrito'])

    expect(await screen.findByText('Auriculares Inalámbricos Studio Pro')).toBeInTheDocument()
    expect(screen.getByText('$60.48')).toBeInTheDocument()
    expect(screen.getByText('$438.48')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Proceder al checkout/i })).toBeEnabled()
  })

  it('5. Confirma una orden en Checkout y muestra el comprobante ORD-2026-0001 en estado PENDIENTE', async () => {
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

  it('6. Protege /admin con RBAC (bloquea a CLIENTE y permite acceso a ADMIN con KPIs y CRUD)', async () => {
    // 6a. Cliente intenta entrar a /admin -> redirigido a catálogo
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

    // 6b. Admin entra a /admin -> ve KPIs y productos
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
      stockBajo: 0,
      agotados: 1,
      unidadesTotales: 14,
      valorInventario: 2646,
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
    expect(await screen.findByText('$2646.00')).toBeInTheDocument()
  })
})
