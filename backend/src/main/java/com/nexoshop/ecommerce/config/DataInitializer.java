package com.nexoshop.ecommerce.config;

import com.nexoshop.ecommerce.entity.*;
import com.nexoshop.ecommerce.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {
    private final ClienteRepository clienteRepo;
    private final DireccionEnvioRepository direccionRepo;
    private final CarritoRepository carritoRepo;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(ClienteRepository clienteRepo,
                           DireccionEnvioRepository direccionRepo,
                           CarritoRepository carritoRepo,
                           PasswordEncoder passwordEncoder) {
        this.clienteRepo = clienteRepo;
        this.direccionRepo = direccionRepo;
        this.carritoRepo = carritoRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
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
}
