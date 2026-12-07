# Mini Comercio Electrónico (NexoShop)

Tienda virtual con catálogo, carrito de compras y gestión de pedidos.

- **Módulos del sistema:** Productos, Clientes, Carrito y Órdenes.
- **Stack tecnológico objetivo:** React (Frontend) / Spring Boot (Backend) / PostgreSQL (Base de Datos).
- **Estado actual:** ✅ **Semana 1 — Sprint 1: Análisis y Diseño** (sin código ni despliegue en esta fase).

---

## Entregables del Sprint 1

| Entregable | Ubicación | Descripción |
|---|---|---|
| **Documento SRS Completo (Word)** | [`docs/srs/Mini_Comercio_Electronico_Sprint1.docx`](docs/srs/Mini_Comercio_Electronico_Sprint1.docx) | SRS IEEE 830 / ISO 29148, 15 Reglas de Negocio, 24 RF, 14 RNF, Matriz RBAC, Interfaces Externas, Riesgos, Trazabilidad, 16 Casos de Uso, 80 Historias de Usuario, MER y Prototipos HD. |
| **MER editable (draw.io + PNG)** | [`docs/mer/mer_mini_comercio_electronico.drawio`](docs/mer/mer_mini_comercio_electronico.drawio) | Modelo Entidad-Relación en notación Crow's Foot (3FN, 6 entidades). |
| **Diagramas de Casos de Uso (draw.io + PNG)** | [`docs/uml/casos_de_uso/`](docs/uml/casos_de_uso/) | Diagrama general (`CU-01`..`CU-16`), 4 diagramas por módulo y archivo multipágina draw.io con los **16 Casos de Uso individuales**. |
| **Diagramas UML (draw.io + PNG)** | [`docs/uml/diagramas_uml/`](docs/uml/diagramas_uml/) | Clases del dominio, Secuencia (Checkout), Actividades (Swimlanes), Máquina de Estados (Orden) y Paquetes (4 módulos). |
| **Prototipos HD (Google Stitch)** | [`docs/prototipos/`](docs/prototipos/) | 6 capturas individuales en 1440 px generadas en [Google Stitch](https://stitch.google.com/projects/8448869284130960179). |

---

## Diagramas de Casos de Uso (draw.io)

- **General (CU-01 a CU-16):** [`.drawio`](docs/uml/casos_de_uso/00_casos_de_uso_general.drawio) | [`.png`](docs/uml/casos_de_uso/00_casos_de_uso_general.png)
- **Módulo Productos (CU-01 a CU-04):** [`.drawio`](docs/uml/casos_de_uso/01_cu_modulo_productos.drawio) | [`.png`](docs/uml/casos_de_uso/01_cu_modulo_productos.png)
- **Módulo Clientes (CU-05 a CU-08):** [`.drawio`](docs/uml/casos_de_uso/02_cu_modulo_clientes.drawio) | [`.png`](docs/uml/casos_de_uso/02_cu_modulo_clientes.png)
- **Módulo Carrito (CU-09 a CU-12):** [`.drawio`](docs/uml/casos_de_uso/03_cu_modulo_carrito.drawio) | [`.png`](docs/uml/casos_de_uso/03_cu_modulo_carrito.png)
- **Módulo Órdenes (CU-13 a CU-16):** [`.drawio`](docs/uml/casos_de_uso/04_cu_modulo_ordenes.drawio) | [`.png`](docs/uml/casos_de_uso/04_cu_modulo_ordenes.png)
- **16 Casos de Uso individuales (16 pestañas en draw.io):** [`05_casos_de_uso_individuales_CU01_a_CU16.drawio`](docs/uml/casos_de_uso/05_casos_de_uso_individuales_CU01_a_CU16.drawio)

![Casos de Uso Generales](docs/uml/casos_de_uso/00_casos_de_uso_general.png)

---

## Diagramas UML de Análisis y Diseño (draw.io)

| Diagrama UML | Archivo editable (draw.io) | Vista PNG HD |
|---|---|---|
| **Clases del Dominio (Conceptual)** | [`01_uml_clases_dominio.drawio`](docs/uml/diagramas_uml/01_uml_clases_dominio.drawio) | [`01_uml_clases_dominio.png`](docs/uml/diagramas_uml/01_uml_clases_dominio.png) |
| **Secuencia (Carrito y Checkout)** | [`02_uml_secuencia_compra_checkout.drawio`](docs/uml/diagramas_uml/02_uml_secuencia_compra_checkout.drawio) | [`02_uml_secuencia_compra_checkout.png`](docs/uml/diagramas_uml/02_uml_secuencia_compra_checkout.png) |
| **Actividades (Proceso de Compra)** | [`03_uml_actividades_proceso_compra.drawio`](docs/uml/diagramas_uml/03_uml_actividades_proceso_compra.drawio) | [`03_uml_actividades_proceso_compra.png`](docs/uml/diagramas_uml/03_uml_actividades_proceso_compra.png) |
| **Máquina de Estados (Orden)** | [`04_uml_estados_orden.drawio`](docs/uml/diagramas_uml/04_uml_estados_orden.drawio) | [`04_uml_estados_orden.png`](docs/uml/diagramas_uml/04_uml_estados_orden.png) |
| **Paquetes (4 Módulos del Dominio)** | [`05_uml_paquetes_modulos.drawio`](docs/uml/diagramas_uml/05_uml_paquetes_modulos.drawio) | [`05_uml_paquetes_modulos.png`](docs/uml/diagramas_uml/05_uml_paquetes_modulos.png) |

---

## Modelo Entidad-Relación (draw.io)

![MER Mini Comercio Electrónico](docs/mer/mer_mini_comercio_electronico.png)

---

## Prototipos de Interfaces (Google Stitch)

1. **Catálogo de Productos:** [`screen1_catalogo.png`](docs/prototipos/screen1_catalogo.png)
2. **Detalle de Producto:** [`screen2_detalle.png`](docs/prototipos/screen2_detalle.png)
3. **Carrito de Compras:** [`screen3_carrito.png`](docs/prototipos/screen3_carrito.png)
4. **Checkout y Confirmación de Orden:** [`screen4_checkout.png`](docs/prototipos/screen4_checkout.png)
5. **Login y Registro de Cliente:** [`screen5_login.png`](docs/prototipos/screen5_login.png)
6. **Panel de Administración — Gestión de Productos:** [`screen6_admin.png`](docs/prototipos/screen6_admin.png)
