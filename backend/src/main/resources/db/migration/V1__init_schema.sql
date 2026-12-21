-- ============================================================================
-- V1__init_schema.sql
-- Esquema relacional PostgreSQL (9 Entidades 3FN) - Mini Comercio Electrónico
-- Alineado 100% con el MER v3.0 del Sprint 1
-- ============================================================================

-- 1. CLIENTE
CREATE TABLE cliente (
    id_cliente      BIGSERIAL PRIMARY KEY,
    nombre_completo VARCHAR(150) NOT NULL,
    correo          VARCHAR(150) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    telefono        VARCHAR(30),
    rol             VARCHAR(20)  NOT NULL CHECK (rol IN ('CLIENTE', 'ADMIN')),
    activo          BOOLEAN      NOT NULL DEFAULT TRUE,
    fecha_registro  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX uq_cliente_correo_lower ON cliente (LOWER(correo));

-- 2. DIRECCION_ENVIO
CREATE TABLE direccion_envio (
    id_direccion    BIGSERIAL PRIMARY KEY,
    id_cliente      BIGINT       NOT NULL REFERENCES cliente(id_cliente) ON DELETE CASCADE,
    etiqueta        VARCHAR(50)  NOT NULL,
    direccion_linea VARCHAR(255) NOT NULL,
    ciudad          VARCHAR(80)  NOT NULL,
    codigo_postal   VARCHAR(20)  NOT NULL,
    es_principal    BOOLEAN      NOT NULL DEFAULT FALSE
);
CREATE INDEX idx_direccion_cliente ON direccion_envio(id_cliente);

-- 3. CATEGORIA
CREATE TABLE categoria (
    id_categoria    BIGSERIAL PRIMARY KEY,
    nombre          VARCHAR(80)  NOT NULL UNIQUE,
    slug            VARCHAR(100) NOT NULL UNIQUE,
    activa          BOOLEAN      NOT NULL DEFAULT TRUE
);

-- 4. PRODUCTO
CREATE TABLE producto (
    id_producto         BIGSERIAL PRIMARY KEY,
    id_categoria        BIGINT        NOT NULL REFERENCES categoria(id_categoria),
    sku                 VARCHAR(40)   NOT NULL UNIQUE,
    nombre              VARCHAR(150)  NOT NULL,
    descripcion         TEXT,
    precio              NUMERIC(12,2) NOT NULL CHECK (precio > 0),
    stock               INTEGER       NOT NULL DEFAULT 0 CHECK (stock >= 0),
    imagen_url          VARCHAR(500),
    activo              BOOLEAN       NOT NULL DEFAULT TRUE,
    fecha_creacion      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_producto_categoria ON producto(id_categoria);
CREATE INDEX idx_producto_activo_precio ON producto(activo, precio);

-- 5. CARRITO (1:1 con CLIENTE)
CREATE TABLE carrito (
    id_carrito          BIGSERIAL PRIMARY KEY,
    id_cliente          BIGINT    NOT NULL UNIQUE REFERENCES cliente(id_cliente) ON DELETE CASCADE,
    fecha_actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 6. ITEM_CARRITO (N:M Carrito <-> Producto)
CREATE TABLE item_carrito (
    id_item_carrito BIGSERIAL PRIMARY KEY,
    id_carrito      BIGINT    NOT NULL REFERENCES carrito(id_carrito) ON DELETE CASCADE,
    id_producto     BIGINT    NOT NULL REFERENCES producto(id_producto),
    cantidad        INTEGER   NOT NULL CHECK (cantidad > 0),
    fecha_agregado  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_item_carrito_producto UNIQUE (id_carrito, id_producto)
);

-- 7. ORDEN
CREATE TABLE orden (
    id_orden          BIGSERIAL PRIMARY KEY,
    codigo_orden      VARCHAR(30)   NOT NULL UNIQUE,
    id_cliente        BIGINT        NOT NULL REFERENCES cliente(id_cliente),
    fecha_orden       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    estado_actual     VARCHAR(20)   NOT NULL CHECK (estado_actual IN ('PENDIENTE', 'CONFIRMADA', 'ENVIADA', 'ENTREGADA', 'CANCELADA')),
    direccion_entrega VARCHAR(255)  NOT NULL,
    subtotal          NUMERIC(12,2) NOT NULL CHECK (subtotal >= 0),
    impuestos         NUMERIC(12,2) NOT NULL CHECK (impuestos >= 0),
    total             NUMERIC(12,2) NOT NULL CHECK (total > 0)
);
CREATE INDEX idx_orden_cliente_fecha ON orden(id_cliente, fecha_orden DESC);
CREATE INDEX idx_orden_estado ON orden(estado_actual);

-- 8. ITEM_ORDEN (N:M Orden <-> Producto, precio congelado RN-10)
CREATE TABLE item_orden (
    id_item_orden   BIGSERIAL PRIMARY KEY,
    id_orden        BIGINT        NOT NULL REFERENCES orden(id_orden) ON DELETE CASCADE,
    id_producto     BIGINT        NOT NULL REFERENCES producto(id_producto),
    cantidad        INTEGER       NOT NULL CHECK (cantidad > 0),
    precio_unitario NUMERIC(12,2) NOT NULL CHECK (precio_unitario > 0),
    subtotal        NUMERIC(12,2) NOT NULL CHECK (subtotal > 0)
);
CREATE INDEX idx_item_orden_orden ON item_orden(id_orden);

-- 9. HISTORIAL_ESTADO_ORDEN (Auditoría inmutable RF-30 / RNF-18)
CREATE TABLE historial_estado_orden (
    id_historial    BIGSERIAL PRIMARY KEY,
    id_orden        BIGINT       NOT NULL REFERENCES orden(id_orden) ON DELETE CASCADE,
    estado_anterior VARCHAR(20),
    estado_nuevo    VARCHAR(20)  NOT NULL CHECK (estado_nuevo IN ('PENDIENTE', 'CONFIRMADA', 'ENVIADA', 'ENTREGADA', 'CANCELADA')),
    cambiado_por    BIGINT       NOT NULL REFERENCES cliente(id_cliente),
    fecha_cambio    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    observacion     VARCHAR(255)
);
CREATE INDEX idx_historial_orden ON historial_estado_orden(id_orden, fecha_cambio);
