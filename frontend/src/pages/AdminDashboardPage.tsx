import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Package, ShoppingBag, Users, Plus, Pencil, Trash2, RotateCcw, LogOut, Store } from 'lucide-react'
import { api } from '../lib/api'
import { productoSchema } from '../lib/schemas'
import { useStore } from '../context/StoreContext'
import type { CategoriaResponse, EstadoOrden, InventarioKpiResponse, OrdenResponse, PerfilResponse, ProductoResponse } from '../types/api'
import { Badge, Button, Card, Sheet } from '../components/ui/Primitives'

export function AdminDashboardPage() {
  const { user, logout, notify } = useStore()
  const [section, setSection] = useState<'productos' | 'ordenes' | 'clientes'>('productos')

  const [productos, setProductos] = useState<ProductoResponse[]>([])
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([])
  const [kpis, setKpis] = useState<InventarioKpiResponse | null>(null)
  const [qProd, setQProd] = useState('')

  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState<ProductoResponse | null>(null)
  const [form, setForm] = useState({ idCategoria: 1, sku: '', nombre: '', descripcion: '', precio: '', stock: '0', imagenUrl: '', activo: true })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const [ordenes, setOrdenes] = useState<OrdenResponse[]>([])
  const [clientes, setClientes] = useState<PerfilResponse[]>([])

  const loadProductos = useCallback(async () => {
    try {
      const [pRes, kRes, cRes] = await Promise.all([
        api.getProductosAdmin(qProd),
        api.getInventarioKpis(),
        api.getCategorias(),
      ])
      setProductos(pRes.content)
      setKpis(kRes)
      setCategorias(cRes)
    } catch {}
  }, [qProd])

  const loadOrdenes = useCallback(async () => {
    try {
      const res = await api.getOrdenesAdmin()
      setOrdenes(res.content)
    } catch {}
  }, [])

  const loadClientes = useCallback(async () => {
    try {
      const res = await api.getClientesAdmin()
      setClientes(res.content)
    } catch {}
  }, [])

  useEffect(() => {
    if (section === 'productos') loadProductos()
    if (section === 'ordenes') loadOrdenes()
    if (section === 'clientes') loadClientes()
  }, [section, loadProductos, loadOrdenes, loadClientes])

  const openNew = () => {
    setEditing(null)
    setForm({ idCategoria: categorias[0]?.idCategoria ?? 1, sku: '', nombre: '', descripcion: '', precio: '', stock: '0', imagenUrl: '', activo: true })
    setFormErrors({})
    setSheetOpen(true)
  }

  const openEdit = (p: ProductoResponse) => {
    setEditing(p)
    setForm({
      idCategoria: p.idCategoria,
      sku: p.sku,
      nombre: p.nombre,
      descripcion: p.descripcion ?? '',
      precio: String(p.precio),
      stock: String(p.stock),
      imagenUrl: p.imagenUrl ?? '',
      activo: p.activo,
    })
    setFormErrors({})
    setSheetOpen(true)
  }

  const handleSaveProducto = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormErrors({})
    const parsed = productoSchema.safeParse(form)
    if (!parsed.success) {
      const errs: Record<string, string> = {}
      parsed.error.issues.forEach((i) => { errs[String(i.path[0])] = i.message })
      setFormErrors(errs)
      return
    }
    try {
      if (editing) {
        await api.editarProducto(editing.idProducto, parsed.data)
        notify('Producto actualizado correctamente.')
      } else {
        await api.crearProducto(parsed.data)
        notify('Producto creado correctamente.')
      }
      setSheetOpen(false)
      loadProductos()
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Error al guardar producto.', 'error')
    }
  }

  const handleToggleActivo = async (p: ProductoResponse) => {
    try {
      if (p.activo) await api.desactivarProducto(p.idProducto)
      else await api.activarProducto(p.idProducto)
      notify(p.activo ? 'Producto desactivado.' : 'Producto reactivado.', 'info')
      loadProductos()
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Error al cambiar estado.', 'error')
    }
  }

  const handleEstadoOrden = async (idOrden: number, nuevoEstado: EstadoOrden) => {
    try {
      await api.cambiarEstadoOrden(idOrden, nuevoEstado)
      notify(`Orden actualizada a ${nuevoEstado}.`)
      loadOrdenes()
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Transición de estado no permitida.', 'error')
    }
  }

  const renderBadgeProducto = (p: ProductoResponse) => {
    if (!p.activo) return <Badge variant="slate">Inactivo</Badge>
    if (p.stock === 0) return <Badge variant="red">Agotado</Badge>
    if (p.stock <= 5) return <Badge variant="amber">Stock bajo</Badge>
    return <Badge variant="green">Activo</Badge>
  }

  return (
    <div className="min-h-screen flex flex-col md:grid md:grid-cols-[248px_minmax(0,1fr)] bg-slate-50 w-full overflow-x-hidden">
      {/* Navegación Admin (barra compacta en móvil, sidebar vertical en md+) */}
      <aside className="bg-slate-900 text-slate-200 p-3.5 md:p-5 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between mb-3 md:mb-8">
            <Link to="/" className="flex items-center gap-2 font-extrabold text-white text-base md:text-lg">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-sm">N</span>
              <div>
                NexoShop
                <div className="text-[11px] font-normal text-slate-400">Panel Admin</div>
              </div>
            </Link>
            <div className="flex md:hidden items-center gap-1">
              <Link to="/" className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-semibold text-slate-200">
                <Store className="h-3.5 w-3.5" /> Tienda
              </Link>
              <button onClick={logout} title="Cerrar sesión" className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>

          <nav className="grid grid-cols-3 md:flex md:flex-col gap-1.5 text-xs md:text-sm">
            <button
              onClick={() => setSection('productos')}
              className={`flex items-center justify-center md:justify-start gap-1.5 md:gap-2.5 rounded-lg px-2.5 py-2.5 font-semibold cursor-pointer ${section === 'productos' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}
            >
              <Package className="h-4 w-4 shrink-0" /> <span>Productos</span>
            </button>
            <button
              onClick={() => setSection('ordenes')}
              className={`flex items-center justify-center md:justify-start gap-1.5 md:gap-2.5 rounded-lg px-2.5 py-2.5 font-semibold cursor-pointer ${section === 'ordenes' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}
            >
              <ShoppingBag className="h-4 w-4 shrink-0" /> <span>Órdenes</span>
            </button>
            <button
              onClick={() => setSection('clientes')}
              className={`flex items-center justify-center md:justify-start gap-1.5 md:gap-2.5 rounded-lg px-2.5 py-2.5 font-semibold cursor-pointer ${section === 'clientes' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}
            >
              <Users className="h-4 w-4 shrink-0" /> <span>Clientes</span>
            </button>
          </nav>
        </div>

        <div className="hidden md:flex border-t border-slate-800 pt-4 items-center justify-between text-xs">
          <div className="min-w-0">
            <div className="font-bold text-white truncate">{user?.nombreCompleto}</div>
            <div className="text-slate-400">Rol: {user?.rol}</div>
          </div>
          <button onClick={logout} title="Cerrar sesión" className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </aside>

      {/* Contenido Principal */}
      <main className="p-3.5 sm:p-6 md:p-8 flex flex-col gap-5 min-w-0">
        {section === 'productos' && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Gestión de Productos e Inventario</h1>
                <p className="text-xs text-slate-500">CRUD completo, alertas de stock bajo y borrado lógico (RN-14).</p>
              </div>
              <Button variant="primary" onClick={openNew} className="w-full sm:w-auto">
                <Plus className="h-4 w-4" /> Nuevo producto
              </Button>
            </div>

            {kpis && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <Card className="p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Total Productos</div>
                  <div className="text-xl sm:text-2xl font-extrabold mt-1">{kpis.totalProductos}</div>
                  <div className="text-[11px] text-emerald-600 mt-0.5">{kpis.activos} act. · {kpis.inactivos} inact.</div>
                </Card>
                <Card className="p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Stock Bajo (≤ 5)</div>
                  <div className="text-xl sm:text-2xl font-extrabold text-amber-600 mt-1">{kpis.stockBajo}</div>
                </Card>
                <Card className="p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Agotados</div>
                  <div className="text-xl sm:text-2xl font-extrabold text-red-600 mt-1">{kpis.agotados}</div>
                </Card>
                <Card className="p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Valor Inventario</div>
                  <div className="text-xl sm:text-2xl font-extrabold text-blue-900 mt-1">${kpis.valorInventario.toFixed(2)}</div>
                </Card>
              </div>
            )}

            <Card className="overflow-hidden">
              <div className="p-3.5 sm:p-4 border-b border-slate-200 bg-slate-50">
                <input
                  type="search"
                  value={qProd}
                  onChange={(e) => setQProd(e.target.value)}
                  placeholder="Buscar por nombre, SKU o categoría..."
                  className="w-full sm:max-w-sm rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              {/* Vista de Tarjetas en Teléfono (< md) */}
              <div className="md:hidden divide-y divide-slate-100">
                {productos.map((p) => (
                  <div key={p.idProducto} className="p-3.5 flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900">{p.nombre}</div>
                        <div className="text-xs text-slate-500">SKU: {p.sku} · {p.categoriaNombre}</div>
                      </div>
                      {renderBadgeProducto(p)}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span>Precio: <strong className="text-sm text-slate-900">${p.precio.toFixed(2)}</strong></span>
                      <span>Stock: <strong>{p.stock} uds</strong></span>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEdit(p)} className="flex-1">
                        <Pencil className="h-3.5 w-3.5" /> Editar
                      </Button>
                      <Button variant={p.activo ? 'destructive' : 'outline'} size="sm" onClick={() => handleToggleActivo(p)}>
                        {p.activo ? <Trash2 className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tabla completa en Tablet / Escritorio (md+) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Producto / SKU</th>
                      <th className="px-4 py-3">Categoría</th>
                      <th className="px-4 py-3">Precio</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {productos.map((p) => (
                      <tr key={p.idProducto}>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{p.nombre}</div>
                          <div className="text-xs text-slate-500">{p.sku}</div>
                        </td>
                        <td className="px-4 py-3"><Badge variant="blue">{p.categoriaNombre}</Badge></td>
                        <td className="px-4 py-3 font-bold">${p.precio.toFixed(2)}</td>
                        <td className="px-4 py-3 font-semibold">{p.stock} uds</td>
                        <td className="px-4 py-3">{renderBadgeProducto(p)}</td>
                        <td className="px-4 py-3 text-right space-x-1.5">
                          <Button variant="outline" size="sm" onClick={() => openEdit(p)}><Pencil className="h-3.5 w-3.5" /> Editar</Button>
                          <Button variant={p.activo ? 'destructive' : 'outline'} size="sm" onClick={() => handleToggleActivo(p)}>
                            {p.activo ? <Trash2 className="h-3.5 w-3.5" /> : <RotateCcw className="h-3.5 w-3.5" />}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}

        {section === 'ordenes' && (
          <>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Gestión de Órdenes</h1>
            <Card className="overflow-hidden">
              {/* Tarjetas móvil (< md) */}
              <div className="md:hidden divide-y divide-slate-100">
                {ordenes.map((o) => (
                  <div key={o.idOrden} className="p-4 flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-sm">{o.codigoOrden}</span>
                      <Badge variant={o.estadoActual === 'CANCELADA' ? 'red' : o.estadoActual === 'ENTREGADA' ? 'green' : 'amber'}>
                        {o.estadoActual}
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-600">{o.clienteNombre} · <strong>${o.total.toFixed(2)}</strong></div>
                    <div className="flex flex-wrap gap-2">
                      {o.estadoActual === 'PENDIENTE' && <Button size="sm" onClick={() => handleEstadoOrden(o.idOrden, 'CONFIRMADA')}>Confirmar</Button>}
                      {o.estadoActual === 'CONFIRMADA' && <Button size="sm" onClick={() => handleEstadoOrden(o.idOrden, 'ENVIADA')}>Enviar</Button>}
                      {o.estadoActual === 'ENVIADA' && <Button size="sm" onClick={() => handleEstadoOrden(o.idOrden, 'ENTREGADA')}>Entregar</Button>}
                      {(o.estadoActual === 'PENDIENTE' || o.estadoActual === 'CONFIRMADA') && (
                        <Button variant="destructive" size="sm" onClick={() => handleEstadoOrden(o.idOrden, 'CANCELADA')}>Cancelar</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              {/* Tabla md+ */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Código</th>
                      <th className="px-4 py-3">Cliente</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Estado</th>
                      <th className="px-4 py-3 text-right">Transición</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {ordenes.map((o) => (
                      <tr key={o.idOrden}>
                        <td className="px-4 py-3 font-bold">{o.codigoOrden}</td>
                        <td className="px-4 py-3">{o.clienteNombre}<div className="text-xs text-slate-500">{o.clienteCorreo}</div></td>
                        <td className="px-4 py-3 font-bold">${o.total.toFixed(2)}</td>
                        <td className="px-4 py-3"><Badge variant={o.estadoActual === 'CANCELADA' ? 'red' : o.estadoActual === 'ENTREGADA' ? 'green' : 'amber'}>{o.estadoActual}</Badge></td>
                        <td className="px-4 py-3 text-right space-x-1.5">
                          {o.estadoActual === 'PENDIENTE' && <Button size="sm" onClick={() => handleEstadoOrden(o.idOrden, 'CONFIRMADA')}>Confirmar</Button>}
                          {o.estadoActual === 'CONFIRMADA' && <Button size="sm" onClick={() => handleEstadoOrden(o.idOrden, 'ENVIADA')}>Enviar</Button>}
                          {o.estadoActual === 'ENVIADA' && <Button size="sm" onClick={() => handleEstadoOrden(o.idOrden, 'ENTREGADA')}>Entregar</Button>}
                          {(o.estadoActual === 'PENDIENTE' || o.estadoActual === 'CONFIRMADA') && (
                            <Button variant="destructive" size="sm" onClick={() => handleEstadoOrden(o.idOrden, 'CANCELADA')}>Cancelar</Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}

        {section === 'clientes' && (
          <>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">Clientes Registrados</h1>
            <Card className="overflow-hidden">
              <div className="md:hidden divide-y divide-slate-100">
                {clientes.map((c) => (
                  <div key={c.idCliente} className="p-4 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-sm truncate">{c.nombreCompleto}</div>
                      <div className="text-xs text-slate-500 truncate">{c.correo}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge variant={c.rol === 'ADMIN' ? 'dark' : 'blue'}>{c.rol}</Badge>
                      <span className="text-xs text-slate-500">{c.totalOrdenes} órd.</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Nombre</th>
                      <th className="px-4 py-3">Correo</th>
                      <th className="px-4 py-3">Rol</th>
                      <th className="px-4 py-3">Órdenes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {clientes.map((c) => (
                      <tr key={c.idCliente}>
                        <td className="px-4 py-3 font-bold">{c.nombreCompleto}</td>
                        <td className="px-4 py-3 text-slate-600">{c.correo}</td>
                        <td className="px-4 py-3"><Badge variant={c.rol === 'ADMIN' ? 'dark' : 'blue'}>{c.rol}</Badge></td>
                        <td className="px-4 py-3 font-semibold">{c.totalOrdenes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </>
        )}
      </main>

      <Sheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editing ? `Editar: ${editing.nombre}` : 'Nuevo Producto'}
        description="Valida precio > 0, stock >= 0 y SKU único (RN-02, RN-03)."
      >
        <form onSubmit={handleSaveProducto} noValidate className="flex flex-col gap-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700">Categoría *</label>
            <select
              value={form.idCategoria}
              onChange={(e) => setForm({ ...form, idCategoria: Number(e.target.value) })}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
            >
              {categorias.map((c) => (
                <option key={c.idCategoria} value={c.idCategoria}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">SKU *</label>
            <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
            {formErrors.sku && <p className="text-xs text-red-600 mt-1">{formErrors.sku}</p>}
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Nombre *</label>
            <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
            {formErrors.nombre && <p className="text-xs text-red-600 mt-1">{formErrors.nombre}</p>}
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">Descripción</label>
            <textarea rows={3} value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-700">Precio ($) *</label>
              <input type="number" step="0.01" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
              {formErrors.precio && <p className="text-xs text-red-600 mt-1">{formErrors.precio}</p>}
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-700">Stock *</label>
              <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
              {formErrors.stock && <p className="text-xs text-red-600 mt-1">{formErrors.stock}</p>}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-700">URL de imagen</label>
            <input value={form.imagenUrl} onChange={(e) => setForm({ ...form, imagenUrl: e.target.value })} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
          </div>
          <div className="flex gap-2 pt-3">
            <Button type="submit" variant="primary" className="flex-1">Guardar producto</Button>
            <Button type="button" variant="outline" onClick={() => setSheetOpen(false)}>Cancelar</Button>
          </div>
        </form>
      </Sheet>
    </div>
  )
}
