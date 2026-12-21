# Mini Comercio Electrónico — NexoShop Pro (Edición Avanzada v3.0)

Tienda virtual moderna con catálogo facetado, carrito persistente y gestión transaccional de pedidos.

- **Módulos del sistema:** Productos, Clientes, Carrito y Órdenes.
- **Stack tecnológico objetivo:**
  - **Frontend:** React + **shadcn/ui + Radix UI + Tailwind CSS + TanStack Table + Lucide React + React Hook Form + Zod**
  - **Backend:** Spring Boot (lógica de negocio, RBAC, transacciones ACID)
  - **Base de Datos:** PostgreSQL (9 entidades normalizadas en 3FN)
- **Estándares aplicados:** ISO/IEC/IEEE 29148 (SRS), ISO/IEC 25010 (Calidad), WCAG 2.1 AA, OWASP ASVS (conceptual) y Benchmarks UX del **Baymard Institute**.
- **Estado actual:** ✅ **Semana 1 — Sprint 1: Análisis y Diseño Avanzado** (sin código ejecutable ni despliegue en esta fase).

---

## Entregables del Sprint 1 (v3.0)

| Entregable | Ubicación | Contenido Clave |
|---|---|---|
| **SRS Edición Avanzada v3.0 (Word)** | [`docs/srs/Mini_Comercio_Electronico_Sprint1.docx`](docs/srs/Mini_Comercio_Electronico_Sprint1.docx) | Benchmarks Baymard, AS-IS vs TO-BE, RACI, Librería UI (`shadcn/ui + TanStack Table`), **32 RF**, **20 RNF (ISO 25010 / Core Web Vitals)**, **15 RN**, Catálogo de 12 Errores, Matriz RBAC, RTM completa, **16 Casos de Uso**, **80 Historias de Usuario**, MER 9 entidades y 6 Mockups Flagship HD. |
| **Product Backlog (Excel)** | [`docs/backlog/Backlog_Mini_Comercio_Electronico_Sprint1.xlsx`](docs/backlog/Backlog_Mini_Comercio_Electronico_Sprint1.xlsx) | Resumen ejecutivo por módulo + 80 Historias de Usuario (`HU-01`..`HU-80`, 211 pts) con filtros y prioridades por color. |
| **MER Avanzado (draw.io + PNG 2x)** | [`docs/mer/mer_mini_comercio_electronico.drawio`](docs/mer/mer_mini_comercio_electronico.drawio) | **9 entidades 3FN** (`CLIENTE`, `DIRECCION_ENVIO`, `CATEGORIA`, `PRODUCTO`, `CARRITO`, `ITEM_CARRITO`, `ORDEN`, `ITEM_ORDEN`, `HISTORIAL_ESTADO_ORDEN`). |
| **Diagramas de Casos de Uso (draw.io)** | [`docs/uml/casos_de_uso/`](docs/uml/casos_de_uso/) | General (`CU-01`..`CU-16`), 4 diagramas por módulo y multipágina draw.io con los **16 CU individuales**. |
| **Diagramas UML (draw.io + PNG 2x)** | [`docs/uml/diagramas_uml/`](docs/uml/diagramas_uml/) | Clases del dominio, Secuencia (Checkout), Actividades (Swimlanes), Máquina de Estados (Orden), Paquetes y **Componentes Conceptuales (con shadcn/ui)**. |
| **Prototipos Flagship HD (1440px 2x)** | [`docs/prototipos/`](docs/prototipos/) | Rediseño completo estilo **shadcn/ui + Tailwind + Baymard UX** (Hero, filtros facetados, PDP con tabla técnica, stepper 3 pasos, split-screen login y dashboard admin con KPIs y TanStack Table). |

---

## Modelo Entidad-Relación Avanzado (9 Entidades — draw.io)

![MER Avanzado](docs/mer/mer_mini_comercio_electronico.png)

---

## Arquitectura Conceptual de Componentes UML (draw.io)

![Componentes Conceptuales](docs/uml/diagramas_uml/06_uml_componentes_conceptual.png)

---

## Prototipos Flagship HD (React + shadcn/ui + Tailwind + Baymard UX)

| Pantalla | Vista HD (1440 px 2x) |
|---|---|
| **1. Catálogo de Productos (PLP)** | [`screen1_catalogo.png`](docs/prototipos/screen1_catalogo.png) |
| **2. Detalle de Producto (PDP)** | [`screen2_detalle.png`](docs/prototipos/screen2_detalle.png) |
| **3. Carrito de Compras** | [`screen3_carrito.png`](docs/prototipos/screen3_carrito.png) |
| **4. Checkout y Confirmación** | [`screen4_checkout.png`](docs/prototipos/screen4_checkout.png) |
| **5. Login y Registro (Split-Screen)** | [`screen5_login.png`](docs/prototipos/screen5_login.png) |
| **6. Panel Admin (KPIs + TanStack Table)** | [`screen6_admin.png`](docs/prototipos/screen6_admin.png) |

![Catálogo Flagship](docs/prototipos/screen1_catalogo.png)
![Admin Dashboard Flagship](docs/prototipos/screen6_admin.png)
