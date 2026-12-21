package com.nexoshop.ecommerce.config;

import com.nexoshop.ecommerce.entity.*;
import com.nexoshop.ecommerce.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;

@Component
public class DataInitializer implements CommandLineRunner {
    private final ClienteRepository clienteRepo;
    private final DireccionEnvioRepository direccionRepo;
    private final CarritoRepository carritoRepo;
    private final CategoriaRepository categoriaRepo;
    private final ProductoRepository productoRepo;
    private final TicketSoporteRepository ticketRepo;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(ClienteRepository clienteRepo,
                           DireccionEnvioRepository direccionRepo,
                           CarritoRepository carritoRepo,
                           CategoriaRepository categoriaRepo,
                           ProductoRepository productoRepo,
                           TicketSoporteRepository ticketRepo,
                           PasswordEncoder passwordEncoder) {
        this.clienteRepo = clienteRepo;
        this.direccionRepo = direccionRepo;
        this.carritoRepo = carritoRepo;
        this.categoriaRepo = categoriaRepo;
        this.productoRepo = productoRepo;
        this.ticketRepo = ticketRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (categoriaRepo.count() == 0) {
            Categoria c1 = saveCat("Audio", "audio");
            Categoria c2 = saveCat("Periféricos", "perifericos");
            Categoria c3 = saveCat("Wearables", "wearables");
            Categoria c4 = saveCat("Iluminación", "iluminacion");
            Categoria c5 = saveCat("Accesorios", "accesorios");
            Categoria c6 = saveCat("Conectividad", "conectividad");

            // 12 productos de estudio (2 por categoría)
            saveProd(c1, "AUD-SP-001", "Auriculares Inalámbricos Studio Pro", "Cancelación activa de ruido híbrida (ANC), transductores de 40 mm y 38h de autonomía con carga rápida USB-C.", "189.00", 14, "/images/auriculares-studio-pro.png");
            saveProd(c1, "AUD-MC-015", "Micrófono Condensador USB Studio", "Patrón cardioide profesional 24-bit/96kHz, filtro antipop interno, control de ganancia y soporte metálico de escritorio.", "119.00", 11, "/images/microfono-usb-studio.png");

            saveProd(c2, "PER-TM-075", "Teclado Mecánico Compacto 75%", "Chasis de aluminio CNC, switches táctiles intercambiables en caliente y conectividad triple modo.", "129.00", 8, "/images/teclado-mecanico-75.png");
            saveProd(c2, "PER-MS-088", "Mouse Ergonómico Inalámbrico Pro", "Sensor óptico 8000 DPI, rueda electromagnética silenciosa, Bluetooth multi-dispositivo y 70 días de batería USB-C.", "79.00", 16, "/images/mouse-ergonomico-pro.png");

            saveProd(c3, "WRB-RI-012", "Reloj Inteligente Minimalista", "Pantalla AMOLED 1.43\", GPS integrado, monitor biométrico y resistencia al agua 5 ATM.", "249.00", 5, "/images/reloj-minimalista.png");
            saveProd(c3, "WRB-BD-024", "Banda Deportiva AMOLED Fitness", "Pantalla curva AMOLED 1.62\", seguimiento SpO2 y sueño 24/7, 120 modos deportivos y hasta 14 días de autonomía.", "69.00", 14, "/images/banda-deportiva-amoled.png");

            saveProd(c4, "ILU-LE-004", "Lámpara de Escritorio LED Pro", "Índice CRI 95+, brazo articulado de aluminio y regulador táctil de temperatura de color.", "64.00", 22, "/images/lampara-led-pro.png");
            saveProd(c4, "ILU-BM-031", "Barra de Luz LED para Monitor", "Iluminación asimétrica antireflejo para pantalla, cuerpo en aluminio cepillado y dimmer inalámbrico de temperatura.", "54.00", 18, "/images/barra-luz-monitor.png");

            saveProd(c5, "ACC-MU-016", "Mochila Urbana Impermeable 16\"", "Poliéster balístico 900D repelente al agua, compartimento acolchado para portátil 16\" y puerto USB.", "85.00", 0, "/images/mochila-urbana-16.png");
            saveProd(c5, "ACC-SL-064", "Soporte de Aluminio para Laptop", "Estructura ergonómica en aluminio anodizado con ventilación abierta, silicona antideslizante y compatibilidad hasta 17\".", "42.00", 25, "/images/soporte-laptop-aluminio.png");

            saveProd(c6, "CON-HU-008", "Hub USB-C Multipuerto Aluminio", "Salida HDMI 4K@60Hz, Power Delivery 100W, 3x USB 3.2 y lector SD/microSD.", "49.00", 19, "/images/hub-usbc-aluminio.png");
            saveProd(c6, "CON-CG-100", "Cargador GaN 100W 4 Puertos USB-C", "Tecnología Nitruro de Galio (GaN) ultracompacta con 3x USB-C PD + 1x USB-A para cargar laptop, tablet y móvil a la vez.", "59.00", 12, "/images/cargador-gan-100w.png");
        }

        if (!clienteRepo.existsByCorreoIgnoreCase("admin@nexoshop.com")) {
            Cliente admin = new Cliente();
            admin.setNombreCompleto("Carlos Vega (Admin)");
            admin.setCorreo("admin@nexoshop.com");
            admin.setPasswordHash(passwordEncoder.encode("Admin1234!"));
            admin.setTelefono("+57 300 000 0001");
            admin.setRol(RolUsuario.ADMIN);
            clienteRepo.save(admin);
        }

        Cliente cli = clienteRepo.findByCorreoIgnoreCase("sofia.mendoza@correo.com").orElse(null);
        if (cli == null) {
            cli = new Cliente();
            cli.setNombreCompleto("Sofía Mendoza Rojas");
            cli.setCorreo("sofia.mendoza@correo.com");
            cli.setPasswordHash(passwordEncoder.encode("Cliente1234!"));
            cli.setTelefono("+57 310 555 8420");
            cli.setRol(RolUsuario.CLIENTE);
            cli = clienteRepo.save(cli);

            Carrito carrito = new Carrito();
            carrito.setCliente(cli);
            carritoRepo.save(carrito);

            DireccionEnvio dir = new DireccionEnvio();
            dir.setCliente(cli);
            dir.setEtiqueta("Casa Principal");
            dir.setDireccionLinea("Av. Reforma 245, Piso 4, Col. Juárez");
            dir.setCiudad("Ciudad de México");
            dir.setCodigoPostal("06600");
            dir.setEsPrincipal(true);
            direccionRepo.save(dir);
        }

        if (ticketRepo.count() == 0) {
            TicketSoporte t = new TicketSoporte();
            t.setCodigoTicket("TKT-2026-DEMO01");
            t.setCliente(cli);
            t.setNombreContacto(cli.getNombreCompleto());
            t.setCorreoContacto(cli.getCorreo());
            t.setCategoriaSoporte("Envíos y Entregas");
            t.setAsunto("Consulta sobre tiempo de entrega para pedidos urgentes");
            t.setMensaje("Hola equipo NexoShop, ¿el envío estándar de 48h incluye rastreo en tiempo real por correo electrónico?");
            t.setEstado(EstadoTicket.RESUELTO);
            t.setRespuestaAdmin("¡Hola Sofía! Sí, todos nuestros pedidos incluyen número de guía con rastreo en vivo apenas salen de bodega.");
            ticketRepo.save(t);
        }
    }

    private Categoria saveCat(String nombre, String slug) {
        Categoria c = new Categoria();
        c.setNombre(nombre);
        c.setSlug(slug);
        c.setActiva(true);
        return categoriaRepo.save(c);
    }

    private void saveProd(Categoria cat, String sku, String nombre, String desc, String precio, int stock, String img) {
        Producto p = new Producto();
        p.setCategoria(cat);
        p.setSku(sku);
        p.setNombre(nombre);
        p.setDescripcion(desc);
        p.setPrecio(new BigDecimal(precio));
        p.setStock(stock);
        p.setImagenUrl(img);
        p.setActivo(true);
        productoRepo.save(p);
    }
}
