package com.nexoshop.ecommerce.service;

import com.nexoshop.ecommerce.dto.AuthDtos.*;
import com.nexoshop.ecommerce.entity.*;
import com.nexoshop.ecommerce.exception.ApiException;
import com.nexoshop.ecommerce.repository.*;
import com.nexoshop.ecommerce.security.JwtService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class AuthClienteService {
    private final ClienteRepository clienteRepo;
    private final DireccionEnvioRepository direccionRepo;
    private final CarritoRepository carritoRepo;
    private final OrdenRepository ordenRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthClienteService(ClienteRepository clienteRepo,
                              DireccionEnvioRepository direccionRepo,
                              CarritoRepository carritoRepo,
                              OrdenRepository ordenRepo,
                              PasswordEncoder passwordEncoder,
                              JwtService jwtService) {
        this.clienteRepo = clienteRepo;
        this.direccionRepo = direccionRepo;
        this.carritoRepo = carritoRepo;
        this.ordenRepo = ordenRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse registrar(RegisterRequest req) {
        if (clienteRepo.existsByCorreoIgnoreCase(req.correo().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "MSG-02",
                    "Este correo electrónico ya se encuentra registrado. Inicia sesión o usa otro correo.");
        }
        Cliente c = new Cliente();
        c.setNombreCompleto(req.nombreCompleto().trim());
        c.setCorreo(req.correo().trim().toLowerCase());
        c.setPasswordHash(passwordEncoder.encode(req.password()));
        c.setTelefono(req.telefono());
        c.setRol(RolUsuario.CLIENTE);
        c.setActivo(true);
        c = clienteRepo.save(c);

        Carrito carrito = new Carrito();
        carrito.setCliente(c);
        carritoRepo.save(carrito);

        if (req.direccionLinea() != null && !req.direccionLinea().isBlank()) {
            DireccionEnvio dir = new DireccionEnvio();
            dir.setCliente(c);
            dir.setEtiqueta("Principal");
            dir.setDireccionLinea(req.direccionLinea().trim());
            dir.setCiudad(req.ciudad() != null && !req.ciudad().isBlank() ? req.ciudad().trim() : "N/A");
            dir.setCodigoPostal(req.codigoPostal() != null && !req.codigoPostal().isBlank() ? req.codigoPostal().trim() : "00000");
            dir.setEsPrincipal(true);
            direccionRepo.save(dir);
        }

        String token = jwtService.generateToken(c);
        return new AuthResponse(token, "Bearer", c.getIdCliente(), c.getNombreCompleto(), c.getCorreo(), c.getRol().name());
    }

    public AuthResponse login(LoginRequest req) {
        Cliente c = clienteRepo.findByCorreoIgnoreCase(req.correo().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "MSG-01",
                        "Correo o contraseña incorrectos. Verifica tus datos e intenta nuevamente."));
        if (!Boolean.TRUE.equals(c.getActivo()) || !passwordEncoder.matches(req.password(), c.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "MSG-01",
                    "Correo o contraseña incorrectos. Verifica tus datos e intenta nuevamente.");
        }
        String token = jwtService.generateToken(c);
        return new AuthResponse(token, "Bearer", c.getIdCliente(), c.getNombreCompleto(), c.getCorreo(), c.getRol().name());
    }

    public Cliente obtenerPorCorreo(String correo) {
        return clienteRepo.findByCorreoIgnoreCase(correo)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "MSG-12",
                        "Tu sesión ha expirado por seguridad. Inicia sesión nuevamente para continuar."));
    }

    public PerfilResponse obtenerPerfil(String correo) {
        return toPerfil(obtenerPorCorreo(correo));
    }

    @Transactional
    public PerfilResponse actualizarPerfil(String correo, ActualizarPerfilRequest req) {
        Cliente c = obtenerPorCorreo(correo);
        c.setNombreCompleto(req.nombreCompleto().trim());
        c.setTelefono(req.telefono());
        return toPerfil(clienteRepo.save(c));
    }

    @Transactional
    public void cambiarPassword(String correo, CambiarPasswordRequest req) {
        Cliente c = obtenerPorCorreo(correo);
        if (!passwordEncoder.matches(req.passwordActual(), c.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MSG-01", "La contraseña actual no coincide.");
        }
        c.setPasswordHash(passwordEncoder.encode(req.nuevaPassword()));
        clienteRepo.save(c);
    }

    public List<DireccionResponse> listarDirecciones(String correo) {
        Cliente c = obtenerPorCorreo(correo);
        return direccionRepo.findByClienteIdClienteOrderByEsPrincipalDescIdDireccionAsc(c.getIdCliente())
                .stream().map(this::toDireccion).toList();
    }

    @Transactional
    public DireccionResponse crearDireccion(String correo, DireccionRequest req) {
        Cliente c = obtenerPorCorreo(correo);
        List<DireccionEnvio> existentes = direccionRepo.findByClienteIdClienteOrderByEsPrincipalDescIdDireccionAsc(c.getIdCliente());
        boolean principal = Boolean.TRUE.equals(req.esPrincipal()) || existentes.isEmpty();
        if (principal) {
            existentes.forEach(d -> d.setEsPrincipal(false));
            direccionRepo.saveAll(existentes);
        }
        DireccionEnvio dir = new DireccionEnvio();
        dir.setCliente(c);
        dir.setEtiqueta(req.etiqueta().trim());
        dir.setDireccionLinea(req.direccionLinea().trim());
        dir.setCiudad(req.ciudad().trim());
        dir.setCodigoPostal(req.codigoPostal().trim());
        dir.setEsPrincipal(principal);
        return toDireccion(direccionRepo.save(dir));
    }

    @Transactional
    public void eliminarDireccion(String correo, Long idDireccion) {
        Cliente c = obtenerPorCorreo(correo);
        DireccionEnvio dir = direccionRepo.findByIdDireccionAndClienteIdCliente(idDireccion, c.getIdCliente())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Dirección no encontrada."));
        direccionRepo.delete(dir);
    }

    public Page<PerfilResponse> listarClientesAdmin(String q, Pageable pageable) {
        return clienteRepo.buscarClientes(q, pageable).map(this::toPerfil);
    }

    private PerfilResponse toPerfil(Cliente c) {
        long ordenes = ordenRepo.countByClienteIdCliente(c.getIdCliente());
        return new PerfilResponse(c.getIdCliente(), c.getNombreCompleto(), c.getCorreo(),
                c.getTelefono(), c.getRol().name(), c.getActivo(), c.getFechaRegistro(), ordenes);
    }

    private DireccionResponse toDireccion(DireccionEnvio d) {
        return new DireccionResponse(d.getIdDireccion(), d.getEtiqueta(), d.getDireccionLinea(),
                d.getCiudad(), d.getCodigoPostal(), d.getEsPrincipal());
    }
}
