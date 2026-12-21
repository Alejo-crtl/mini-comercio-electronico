import type {
  AuthResponse,
  CarritoResponse,
  CategoriaResponse,
  DireccionResponse,
  EstadoOrden,
  EstadoTicket,
  InventarioKpiResponse,
  OrdenResponse,
  PageResponse,
  PerfilResponse,
  ProductoResponse,
  TicketSoporteResponse,
} from '../types/api'

const API_BASE = import.meta.env.VITE_API_URL ?? ''

export class ApiClientError extends Error {
  status: number
  code: string
  fieldErrors?: Record<string, string>

  constructor(status: number, code: string, message: string, fieldErrors?: Record<string, string>) {
    super(message)
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

function getToken(): string | null {
  try {
    const raw = localStorage.getItem('nexoshop_auth')
    if (!raw) return null
    return (JSON.parse(raw) as AuthResponse).token ?? null
  } catch {
    return null
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers = new Headers(init.headers)
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers })
  if (res.status === 204) return undefined as T

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new ApiClientError(
      res.status,
      data?.code ?? `HTTP-${res.status}`,
      data?.message ?? 'Error al comunicarse con el servidor.',
      data?.errors
    )
  }
  return data as T
}

export const api = {
  // Auth
  login: (body: { correo: string; password: string }) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body: Record<string, unknown>) =>
    request<AuthResponse>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),

  // Clientes & Direcciones
  getPerfil: () => request<PerfilResponse>('/api/clientes/perfil'),
  updatePerfil: (body: { nombreCompleto: string; telefono?: string }) =>
    request<PerfilResponse>('/api/clientes/perfil', { method: 'PUT', body: JSON.stringify(body) }),
  getDirecciones: () => request<DireccionResponse[]>('/api/clientes/direcciones'),
  createDireccion: (body: { etiqueta: string; direccionLinea: string; ciudad: string; codigoPostal: string; esPrincipal?: boolean }) =>
    request<DireccionResponse>('/api/clientes/direcciones', { method: 'POST', body: JSON.stringify(body) }),
  getClientesAdmin: (q = '', page = 0, size = 20) =>
    request<PageResponse<PerfilResponse>>(`/api/admin/clientes?q=${encodeURIComponent(q)}&page=${page}&size=${size}`),

  // Categorías & Productos
  getCategorias: () => request<CategoriaResponse[]>('/api/categorias'),
  getCategoriasAdmin: () => request<CategoriaResponse[]>('/api/admin/categorias'),
  crearCategoria: (body: { nombre: string; slug?: string; activa?: boolean }) =>
    request<CategoriaResponse>('/api/admin/categorias', { method: 'POST', body: JSON.stringify(body) }),
  editarCategoria: (id: number, body: { nombre: string; slug?: string; activa?: boolean }) =>
    request<CategoriaResponse>(`/api/admin/categorias/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  cambiarEstadoCategoria: (id: number, activa: boolean) =>
    request<CategoriaResponse>(`/api/admin/categorias/${id}/estado?activa=${activa}`, { method: 'PATCH' }),
  getProductos: (params: { q?: string; idCategoria?: number; precioMin?: number; precioMax?: number; soloEnStock?: boolean; page?: number; size?: number; sort?: string }) => {
    const sp = new URLSearchParams()
    if (params.q) sp.set('q', params.q)
    if (params.idCategoria) sp.set('idCategoria', String(params.idCategoria))
    if (params.precioMin !== undefined) sp.set('precioMin', String(params.precioMin))
    if (params.precioMax !== undefined) sp.set('precioMax', String(params.precioMax))
    if (params.soloEnStock) sp.set('soloEnStock', 'true')
    sp.set('page', String(params.page ?? 0))
    sp.set('size', String(params.size ?? 12))
    if (params.sort) sp.set('sort', params.sort)
    return request<PageResponse<ProductoResponse>>(`/api/productos?${sp.toString()}`)
  },
  getProductoDetalle: (id: number) => request<ProductoResponse>(`/api/productos/${id}`),
  getProductosAdmin: (q = '', page = 0, size = 20) =>
    request<PageResponse<ProductoResponse>>(`/api/admin/productos?q=${encodeURIComponent(q)}&page=${page}&size=${size}`),
  getInventarioKpis: () => request<InventarioKpiResponse>('/api/admin/productos/kpis'),
  crearProducto: (body: Record<string, unknown>) =>
    request<ProductoResponse>('/api/admin/productos', { method: 'POST', body: JSON.stringify(body) }),
  editarProducto: (id: number, body: Record<string, unknown>) =>
    request<ProductoResponse>(`/api/admin/productos/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  desactivarProducto: (id: number) =>
    request<ProductoResponse>(`/api/admin/productos/${id}`, { method: 'DELETE' }),
  activarProducto: (id: number) =>
    request<ProductoResponse>(`/api/admin/productos/${id}/activar`, { method: 'PATCH' }),

  // Carrito
  getCarrito: () => request<CarritoResponse>('/api/carrito'),
  agregarAlCarrito: (idProducto: number, cantidad: number) =>
    request<CarritoResponse>('/api/carrito/items', { method: 'POST', body: JSON.stringify({ idProducto, cantidad }) }),
  actualizarItemCarrito: (idItemCarrito: number, cantidad: number) =>
    request<CarritoResponse>(`/api/carrito/items/${idItemCarrito}`, { method: 'PUT', body: JSON.stringify({ cantidad }) }),
  eliminarItemCarrito: (idItemCarrito: number) =>
    request<CarritoResponse>(`/api/carrito/items/${idItemCarrito}`, { method: 'DELETE' }),
  vaciarCarrito: () => request<CarritoResponse>('/api/carrito', { method: 'DELETE' }),
  fusionarCarrito: (items: { idProducto: number; cantidad: number }[]) =>
    request<CarritoResponse>('/api/carrito/fusionar', { method: 'POST', body: JSON.stringify(items) }),

  // Órdenes
  checkout: (body: { idDireccion?: number; direccionEntregaManual?: string }) =>
    request<OrdenResponse>('/api/ordenes/checkout', { method: 'POST', body: JSON.stringify(body) }),
  getMisOrdenes: (estado?: EstadoOrden) =>
    request<PageResponse<OrdenResponse>>(`/api/ordenes/mias${estado ? `?estado=${estado}` : ''}`),
  getOrdenDetalle: (idOrden: number) => request<OrdenResponse>(`/api/ordenes/${idOrden}`),
  getOrdenesAdmin: (estado?: EstadoOrden, q = '') => {
    const sp = new URLSearchParams()
    if (estado) sp.set('estado', estado)
    if (q) sp.set('q', q)
    return request<PageResponse<OrdenResponse>>(`/api/admin/ordenes?${sp.toString()}`)
  },
  cambiarEstadoOrden: (idOrden: number, nuevoEstado: EstadoOrden, observacion?: string) =>
    request<OrdenResponse>(`/api/admin/ordenes/${idOrden}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ nuevoEstado, observacion }),
    }),

  // Soporte al Cliente
  crearTicketSoporte: (body: {
    nombreContacto: string
    correoContacto: string
    categoriaSoporte: string
    codigoOrdenRef?: string
    asunto: string
    mensaje: string
  }) => request<TicketSoporteResponse>('/api/soporte/tickets', { method: 'POST', body: JSON.stringify(body) }),
  getMisTicketsSoporte: () => request<TicketSoporteResponse[]>('/api/soporte/mis-tickets'),
  getTicketsAdmin: (estado?: EstadoTicket) =>
    request<TicketSoporteResponse[]>(`/api/admin/soporte/tickets${estado ? `?estado=${estado}` : ''}`),
  actualizarTicketAdmin: (idTicket: number, body: { estado: EstadoTicket; respuestaAdmin?: string }) =>
    request<TicketSoporteResponse>(`/api/admin/soporte/tickets/${idTicket}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),
}
