export type RolUsuario = 'CLIENTE' | 'ADMIN'
export type EstadoOrden = 'PENDIENTE' | 'CONFIRMADA' | 'ENVIADA' | 'ENTREGADA' | 'CANCELADA'
export type EstadoTicket = 'ABIERTO' | 'EN_PROCESO' | 'RESUELTO' | 'CERRADO'

export interface TicketSoporteResponse {
  idTicket: number
  codigoTicket: string
  nombreContacto: string
  correoContacto: string
  categoriaSoporte: string
  codigoOrdenRef?: string | null
  asunto: string
  mensaje: string
  estado: EstadoTicket
  respuestaAdmin?: string | null
  fechaCreacion: string
  fechaActualizacion: string
}

export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export interface AuthResponse {
  token: string
  tipo: string
  idCliente: number
  nombreCompleto: string
  correo: string
  rol: RolUsuario
}

export interface PerfilResponse {
  idCliente: number
  nombreCompleto: string
  correo: string
  telefono?: string
  rol: RolUsuario
  activo: boolean
  fechaRegistro: string
  totalOrdenes: number
}

export interface DireccionResponse {
  idDireccion: number
  etiqueta: string
  direccionLinea: string
  ciudad: string
  codigoPostal: string
  esPrincipal: boolean
}

export interface CategoriaResponse {
  idCategoria: number
  nombre: string
  slug: string
  activa: boolean
  productosActivos: number
}

export interface ProductoResponse {
  idProducto: number
  idCategoria: number
  categoriaNombre: string
  sku: string
  nombre: string
  descripcion?: string
  precio: number
  stock: number
  estadoStock: 'DISPONIBLE' | 'STOCK_BAJO' | 'AGOTADO'
  imagenUrl?: string
  activo: boolean
  fechaCreacion: string
}

export interface InventarioKpiResponse {
  totalProductos: number
  activos: number
  inactivos: number
  stockBajo: number
  agotados: number
  unidadesTotales: number
  valorInventario: number
}

export interface ItemCarritoResponse {
  idItemCarrito: number
  idProducto: number
  sku: string
  nombreProducto: string
  imagenUrl?: string
  precioUnitario: number
  cantidad: number
  stockDisponible: number
  subtotal: number
  alertaStock: boolean
}

export interface CarritoResponse {
  idCarrito: number | null
  totalUnidades: number
  subtotal: number
  impuestos: number
  total: number
  listoParaCheckout: boolean
  items: ItemCarritoResponse[]
}

export interface ItemOrdenResponse {
  idItemOrden: number
  idProducto: number
  sku: string
  nombreProducto: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

export interface HistorialEstadoResponse {
  idHistorial: number
  estadoAnterior: EstadoOrden | null
  estadoNuevo: EstadoOrden
  cambiadoPor: string
  fechaCambio: string
  observacion?: string
}

export interface OrdenResponse {
  idOrden: number
  codigoOrden: string
  idCliente: number
  clienteNombre: string
  clienteCorreo: string
  fechaOrden: string
  estadoActual: EstadoOrden
  direccionEntrega: string
  subtotal: number
  impuestos: number
  total: number
  items: ItemOrdenResponse[]
  historial: HistorialEstadoResponse[]
}
