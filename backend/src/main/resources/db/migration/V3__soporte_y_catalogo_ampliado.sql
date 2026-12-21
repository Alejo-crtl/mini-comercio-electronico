-- ============================================================================
-- V3__soporte_y_catalogo_ampliado.sql
-- Agrega módulo de Soporte al Cliente (ticket_soporte) y amplía el catálogo a 12 productos
-- ============================================================================

CREATE TABLE IF NOT EXISTS ticket_soporte (
    id_ticket          BIGSERIAL PRIMARY KEY,
    codigo_ticket      VARCHAR(30)  NOT NULL UNIQUE,
    id_cliente         BIGINT       REFERENCES cliente(id_cliente) ON DELETE SET NULL,
    nombre_contacto    VARCHAR(150) NOT NULL,
    correo_contacto    VARCHAR(150) NOT NULL,
    categoria_soporte  VARCHAR(50)  NOT NULL,
    codigo_orden_ref   VARCHAR(40),
    asunto             VARCHAR(180) NOT NULL,
    mensaje            TEXT         NOT NULL,
    estado             VARCHAR(20)  NOT NULL DEFAULT 'ABIERTO' CHECK (estado IN ('ABIERTO', 'EN_PROCESO', 'RESUELTO', 'CERRADO')),
    respuesta_admin    TEXT,
    fecha_creacion     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_ticket_estado ON ticket_soporte(estado, fecha_creacion DESC);
CREATE INDEX IF NOT EXISTS idx_ticket_correo ON ticket_soporte(LOWER(correo_contacto));

-- 6 nuevos productos de estudio (12 productos en total, 2 por categoría)
INSERT INTO producto (id_categoria, sku, nombre, descripcion, precio, stock, imagen_url, activo) VALUES
    (1, 'AUD-MC-015', 'Micrófono Condensador USB Studio', 'Patrón cardioide profesional 24-bit/96kHz, filtro antipop interno, control de ganancia y soporte metálico de escritorio.', 119.00, 11, '/images/microfono-usb-studio.png', TRUE),
    (2, 'PER-MS-088', 'Mouse Ergonómico Inalámbrico Pro', 'Sensor óptico 8000 DPI, rueda electromagnética silenciosa, Bluetooth multi-dispositivo y 70 días de batería USB-C.', 79.00, 16, '/images/mouse-ergonomico-pro.png', TRUE),
    (3, 'WRB-BD-024', 'Banda Deportiva AMOLED Fitness', 'Pantalla curva AMOLED 1.62", seguimiento SpO2 y sueño 24/7, 120 modos deportivos y hasta 14 días de autonomía.', 69.00, 14, '/images/banda-deportiva-amoled.png', TRUE),
    (4, 'ILU-BM-031', 'Barra de Luz LED para Monitor', 'Iluminación asimétrica antireflejo para pantalla, cuerpo en aluminio cepillado y dimmer inalámbrico de temperatura.', 54.00, 18, '/images/barra-luz-monitor.png', TRUE),
    (5, 'ACC-SL-064', 'Soporte de Aluminio para Laptop', 'Estructura ergonómica en aluminio anodizado con ventilación abierta, silicona antideslizante y compatibilidad hasta 17".', 42.00, 25, '/images/soporte-laptop-aluminio.png', TRUE),
    (6, 'CON-CG-100', 'Cargador GaN 100W 4 Puertos USB-C', 'Tecnología Nitruro de Galio (GaN) ultracompacta con 3x USB-C PD + 1x USB-A para cargar laptop, tablet y móvil a la vez.', 59.00, 12, '/images/cargador-gan-100w.png', TRUE)
ON CONFLICT (sku) DO NOTHING;
