-- ============================================================================
-- V2__seed_data.sql
-- Datos iniciales de prueba para Mini Comercio Electrónico (NexoShop Pro)
-- ============================================================================

-- Categorías iniciales
INSERT INTO categoria (nombre, slug, activa) VALUES
    ('Audio', 'audio', TRUE),
    ('Periféricos', 'perifericos', TRUE),
    ('Wearables', 'wearables', TRUE),
    ('Iluminación', 'iluminacion', TRUE),
    ('Accesorios', 'accesorios', TRUE),
    ('Conectividad', 'conectividad', TRUE);

-- Productos iniciales (alineados con los mockups Flagship)
INSERT INTO producto (id_categoria, sku, nombre, descripcion, precio, stock, imagen_url, activo) VALUES
    (1, 'AUD-SP-001', 'Auriculares Inalámbricos Studio Pro', 'Cancelación activa de ruido híbrida (ANC), transductores de 40 mm y 38h de autonomía con carga rápida USB-C.', 189.00, 14, '/images/auriculares-studio-pro.png', TRUE),
    (2, 'PER-TM-075', 'Teclado Mecánico Compacto 75%', 'Chasis de aluminio CNC, switches táctiles intercambiables en caliente y conectividad triple modo.', 129.00, 8, '/images/teclado-mecanico-75.png', TRUE),
    (3, 'WRB-RI-012', 'Reloj Inteligente Minimalista', 'Pantalla AMOLED 1.43", GPS integrado, monitor biométrico y resistencia al agua 5 ATM.', 249.00, 5, '/images/reloj-minimalista.png', TRUE),
    (4, 'ILU-LE-004', 'Lámpara de Escritorio LED Pro', 'Índice CRI 95+, brazo articulado de aluminio y regulador táctil de temperatura de color.', 64.00, 22, '/images/lampara-led-pro.png', TRUE),
    (5, 'ACC-MU-016', 'Mochila Urbana Impermeable 16"', 'Poliéster balístico 900D repelente al agua, compartimento acolchado para portátil 16" y puerto USB.', 85.00, 0, '/images/mochila-urbana-16.png', TRUE),
    (6, 'CON-HU-008', 'Hub USB-C Multipuerto Aluminio', 'Salida HDMI 4K@60Hz, Power Delivery 100W, 3x USB 3.2 y lector SD/microSD.', 49.00, 19, '/images/hub-usbc-aluminio.png', TRUE);
