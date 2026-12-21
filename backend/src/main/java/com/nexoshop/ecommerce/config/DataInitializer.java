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
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(ClienteRepository clienteRepo,
                           DireccionEnvioRepository direccionRepo,
                           CarritoRepository carritoRepo,
                           CategoriaRepository categoriaRepo,
                           ProductoRepository productoRepo,
                           PasswordEncoder passwordEncoder) {
        this.clienteRepo = clienteRepo;
        this.direccionRepo = direccionRepo;
        this.carritoRepo = carritoRepo;
        this.categoriaRepo = categoriaRepo;
        this.productoRepo = productoRepo;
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

            saveProd(c1, "AUD-SP-001", "Auriculares Inalámbricos Studio Pro", "Cancelación activa de ruido híbrida (ANC), transductores de 40 mm y 38h de autonomía con carga rápida USB-C.", "189.00", 14, "/images/auriculares-studio-pro.png");
            saveProd(c2, "PER-TM-075", "Teclado Mecánico Compacto 75%", "Chasis de aluminio CNC, switches táctiles intercambiables en caliente y conectividad triple modo.", "129.00", 8, "/images/teclado-mecanico-75.png");
            saveProd(c3, "WRB-RI-012", "Reloj Inteligente Minimalista", "Pantalla AMOLED 1.43\", GPS integrado, monitor biométrico y resistencia al agua 5 ATM.", "249.00", 5, "/images/reloj-minimalista.png");
            saveProd(c4, "ILU-LE-004", "Lámpara de Escritorio LED Pro", "Índice CRI 95+, brazo articulado de aluminio y regulador táctil de temperatura de color.", "64.00", 22, "/images/lampara-led-pro.png");
            saveProd(c5, "ACC-MU-016", "Mochila Urbana Impermeable 16\"", "Poliéster balístico 900D repelente al agua, compartimento acolchado para portátil 16\" y puerto USB.", "85.00", 0, "/images/mochila-urbana-16.png");
            saveProd(c6, "CON-HU-008", "Hub USB-C Multipuerto Aluminio", "Salida HDMI 4K@60Hz, Power Delivery 100W, 3x USB 3.2 y lector SD/microSD.", "49.00", 19, "/images/hub-usbc-aluminio.png");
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

        if (!clienteRepo.existsByCorreoIgnoreCase("sofia.mendoza@correo.com")) {
            Cliente cli = new Cliente();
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
