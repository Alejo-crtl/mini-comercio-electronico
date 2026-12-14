# Documentación de la API REST — Semana 2, Sprint 2 (NexoShop Pro)

- **Base URL local:** `http://localhost:8080`
- **Swagger UI interactivo (OpenAPI 3):** `http://localhost:8080/swagger-ui.html`
- **Especificación JSON OpenAPI:** `http://localhost:8080/v3/api-docs`
- **Autenticación:** `Authorization: Bearer <JWT_TOKEN>`
- **Base de datos:** PostgreSQL 16 (`docker compose up -d`), esquema versionado con **Flyway** (`V1__init_schema.sql` y `V2__seed_data.sql` — 9 entidades 3FN).

## Credenciales Semilla (Entorno Local)
| Rol | Correo | Contraseña |
|---|---|---|
| `ADMIN` | `admin@nexoshop.com` | `Admin1234!` |
| `CLIENTE` | `sofia.mendoza@correo.com` | `Cliente1234!` |

---

## 1. Autenticación (`/api/auth`)
| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/api/auth/register` | Público | Registra un cliente (`CLIENTE`), crea su carrito 1:1 y retorna JWT. |
| `POST` | `/api/auth/login` | Público | Autentica Cliente o Admin con BCrypt y retorna JWT. |

## 2. Clientes y Direcciones (`/api/clientes`, `/api/admin/clientes`)
| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/clientes/perfil` | Autenticado | Consulta datos del perfil propio y total de órdenes. |
| `PUT` | `/api/clientes/perfil` | Autenticado | Actualiza nombre y teléfono del cliente autenticado. |
| `PATCH` | `/api/clientes/perfil/password` | Autenticado | Cambia la contraseña validando la clave actual. |
| `GET` | `/api/clientes/direcciones` | Autenticado | Lista la libreta de direcciones de envío propias. |
| `POST` | `/api/clientes/direcciones` | Autenticado | Crea una nueva dirección de envío (marcable como principal). |
| `DELETE` | `/api/clientes/direcciones/{id}` | Autenticado | Elimina una dirección de envío propia. |
| `GET` | `/api/admin/clientes?q=&page=&size=` | `ADMIN` | Lista y busca clientes registrados paginados. |

## 3. Productos y Categorías (`/api/productos`, `/api/categorias`, `/api/admin/productos`)
| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/categorias` | Público | Lista categorías activas con conteo de productos activos. |
| `GET` | `/api/productos` | Público | Catálogo paginado con filtros `q`, `idCategoria`, `precioMin`, `precioMax`, `soloEnStock` y `sort`. |
| `GET` | `/api/productos/{id}` | Público | Detalle completo de un producto activo. |
| `GET` | `/api/admin/productos` | `ADMIN` | Lista todos los productos (activos e inactivos). |
| `GET` | `/api/admin/productos/kpis` | `ADMIN` | Devuelve KPIs de inventario (total, activos, stock bajo, agotados, valor). |
| `POST` | `/api/admin/productos` | `ADMIN` | Crea un producto validando `precio > 0`, `stock >= 0` y SKU único. |
| `PUT` | `/api/admin/productos/{id}` | `ADMIN` | Edita un producto sin alterar precios históricos de órdenes. |
| `DELETE` | `/api/admin/productos/{id}` | `ADMIN` | Desactiva un producto (borrado lógico `RN-14`). |
| `PATCH` | `/api/admin/productos/{id}/activar` | `ADMIN` | Reactiva un producto inactivo. |
| `POST` | `/api/admin/categorias` | `ADMIN` | Crea una nueva categoría normalizada. |

## 4. Carrito de Compras (`/api/carrito`)
| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/api/carrito` | Autenticado | Consulta ítems, subtotales, impuestos (16%), total y alertas de stock. |
| `POST` | `/api/carrito/items` | Autenticado | Agrega producto (acumula si ya existe y valida stock `RN-04..06`). |
| `PUT` | `/api/carrito/items/{idItem}` | Autenticado | Actualiza cantidad de un ítem validando stock máximo. |
| `DELETE` | `/api/carrito/items/{idItem}` | Autenticado | Elimina un ítem individual del carrito. |
| `DELETE` | `/api/carrito` | Autenticado | Vacía completamente el carrito. |
| `POST` | `/api/carrito/fusionar` | Autenticado | Fusiona ítems del carrito visitante al iniciar sesión. |

## 5. Órdenes y Checkout (`/api/ordenes`, `/api/admin/ordenes`)
| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/api/ordenes/checkout` | Autenticado | Transacción ACID: valida stock, crea `ORD-AAAA-NNNN` en `PENDIENTE`, congela precios, descuenta stock, registra auditoría y vacía carrito. |
| `GET` | `/api/ordenes/mias?estado=` | Autenticado | Historial paginado de órdenes propias del cliente. |
| `GET` | `/api/ordenes/{id}` | Autenticado / `ADMIN` | Detalle histórico inmutable e historial de cambios de estado. |
| `GET` | `/api/admin/ordenes` | `ADMIN` | Listado administrativo filtrable por `estado`, `q`, `desde` y `hasta`. |
| `PATCH` | `/api/admin/ordenes/{id}/estado` | `ADMIN` | Cambia estado respetando `RN-12`; si pasa a `CANCELADA`, repone stock automáticamente (`RN-13`) y registra auditoría. |

---

## Cómo ejecutar el Backend localmente

```powershell
# 1. Levantar PostgreSQL 16 con Docker
docker compose up -d

# 2. Ejecutar Spring Boot (Flyway creará las 9 tablas y datos semilla automáticamente)
cd backend
.\mvnw.cmd spring-boot:run
```
Luego abre Swagger UI en: `http://localhost:8080/swagger-ui.html`.
