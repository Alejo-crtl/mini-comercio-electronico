package com.nexoshop.ecommerce.service;

import com.nexoshop.ecommerce.dto.CarritoOrdenDtos.*;
import com.nexoshop.ecommerce.entity.*;
import com.nexoshop.ecommerce.exception.ApiException;
import com.nexoshop.ecommerce.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.List;

@Service
public class OrdenService {
    private final OrdenRepository ordenRepo;
    private final CarritoRepository carritoRepo;
    private final ProductoRepository productoRepo;
    private final DireccionEnvioRepository direccionRepo;
    private final AuthClienteService authClienteService;
    private final BigDecimal taxRate;

    public OrdenService(OrdenRepository ordenRepo,
                        CarritoRepository carritoRepo,
                        ProductoRepository productoRepo,
                        DireccionEnvioRepository direccionRepo,
                        AuthClienteService authClienteService,
                        @Value("${app.tax-rate:0.16}") BigDecimal taxRate) {
        this.ordenRepo = ordenRepo;
        this.carritoRepo = carritoRepo;
        this.productoRepo = productoRepo;
        this.direccionRepo = direccionRepo;
        this.authClienteService = authClienteService;
        this.taxRate = taxRate;
    }

    @Transactional
    public OrdenResponse confirmarCheckout(String correo, CheckoutRequest req) {
        Cliente cliente = authClienteService.obtenerPorCorreo(correo);
        Carrito carrito = carritoRepo.findByClienteIdCliente(cliente.getIdCliente())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "MSG-CART", "Tu carrito está vacío."));

        if (carrito.getItems().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MSG-CART", "Tu carrito está vacío.");
        }

        String direccionEntrega = resolverDireccionEntrega(cliente, req);

        // Validación atómica de stock (RN-08)
        for (ItemCarrito ic : carrito.getItems()) {
            Producto p = ic.getProducto();
            if (!Boolean.TRUE.equals(p.getActivo()) || p.getStock() < ic.getCantidad()) {
                throw new ApiException(HttpStatus.CONFLICT, "MSG-09",
                        "El stock de '" + p.getNombre() + "' cambió a " + p.getStock() + " unidades. Ajusta tu carrito para continuar.");
            }
        }

        Orden orden = new Orden();
        orden.setCliente(cliente);
        orden.setEstadoActual(EstadoOrden.PENDIENTE);
        orden.setDireccionEntrega(direccionEntrega);
        orden.setFechaOrden(LocalDateTime.now());
        orden.setCodigoOrden("ORD-" + Year.now().getValue() + "-" + String.format("%04d", ordenRepo.count() + 1));

        BigDecimal subtotal = BigDecimal.ZERO;
        for (ItemCarrito ic : carrito.getItems()) {
            Producto p = ic.getProducto();
            // Descuento atómico de stock (RN-09)
            p.setStock(p.getStock() - ic.getCantidad());
            productoRepo.save(p);

            ItemOrden io = new ItemOrden();
            io.setOrden(orden);
            io.setProducto(p);
            io.setCantidad(ic.getCantidad());
            io.setPrecioUnitario(p.getPrecio()); // Congelamiento de precio (RN-10)
            BigDecimal lineSub = p.getPrecio().multiply(BigDecimal.valueOf(ic.getCantidad())).setScale(2, RoundingMode.HALF_UP);
            io.setSubtotal(lineSub);
            orden.getItems().add(io);
            subtotal = subtotal.add(lineSub);
        }

        BigDecimal impuestos = subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        orden.setSubtotal(subtotal.setScale(2, RoundingMode.HALF_UP));
        orden.setImpuestos(impuestos);
        orden.setTotal(subtotal.add(impuestos).setScale(2, RoundingMode.HALF_UP));

        // Auditoría inicial (RF-30 / RNF-18)
        HistorialEstadoOrden h = new HistorialEstadoOrden();
        h.setOrden(orden);
        h.setEstadoAnterior(null);
        h.setEstadoNuevo(EstadoOrden.PENDIENTE);
        h.setCambiadoPor(cliente);
        h.setObservacion("Orden creada desde checkout");
        orden.getHistorial().add(h);

        orden = ordenRepo.save(orden);

        // Vaciar carrito tras confirmar (RN-09)
        carrito.getItems().clear();
        carrito.setFechaActualizacion(LocalDateTime.now());
        carritoRepo.save(carrito);

        return toResponse(orden);
    }

    public Page<OrdenResponse> listarMias(String correo, EstadoOrden estado, Pageable pageable) {
        Cliente cliente = authClienteService.obtenerPorCorreo(correo);
        return ordenRepo.findMias(cliente.getIdCliente(), estado, pageable).map(this::toResponse);
    }

    public OrdenResponse obtenerDetalle(String correo, Long idOrden) {
        Cliente usuario = authClienteService.obtenerPorCorreo(correo);
        Orden orden = ordenRepo.findById(idOrden)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Orden no encontrada."));
        if (usuario.getRol() != RolUsuario.ADMIN && !orden.getCliente().getIdCliente().equals(usuario.getIdCliente())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "MSG-11", "No tienes permisos para acceder a esta orden.");
        }
        return toResponse(orden);
    }

    public Page<OrdenResponse> listarAdmin(EstadoOrden estado, String q, LocalDateTime desde, LocalDateTime hasta, Pageable pageable) {
        return ordenRepo.buscarAdmin(estado, q, desde, hasta, pageable).map(this::toResponse);
    }

    @Transactional
    public OrdenResponse cambiarEstadoAdmin(String correoAdmin, Long idOrden, CambiarEstadoRequest req) {
        Cliente admin = authClienteService.obtenerPorCorreo(correoAdmin);
        Orden orden = ordenRepo.findById(idOrden)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Orden no encontrada."));

        EstadoOrden actual = orden.getEstadoActual();
        EstadoOrden destino = req.nuevoEstado();
        if (!actual.puedeTransicionarA(destino)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MSG-10",
                    "No es posible cambiar el estado de " + actual + " a " + destino + ".");
        }

        // Reposición automática de stock al cancelar (RN-13)
        if (destino == EstadoOrden.CANCELADA) {
            for (ItemOrden io : orden.getItems()) {
                Producto p = io.getProducto();
                p.setStock(p.getStock() + io.getCantidad());
                productoRepo.save(p);
            }
        }

        orden.setEstadoActual(destino);
        HistorialEstadoOrden h = new HistorialEstadoOrden();
        h.setOrden(orden);
        h.setEstadoAnterior(actual);
        h.setEstadoNuevo(destino);
        h.setCambiadoPor(admin);
        h.setObservacion(req.observacion() != null ? req.observacion() : "Actualización de estado por administrador");
        orden.getHistorial().add(h);

        return toResponse(ordenRepo.save(orden));
    }

    private String resolverDireccionEntrega(Cliente cliente, CheckoutRequest req) {
        if (req != null && req.idDireccion() != null) {
            DireccionEnvio dir = direccionRepo.findByIdDireccionAndClienteIdCliente(req.idDireccion(), cliente.getIdCliente())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Dirección de envío no encontrada."));
            return dir.getDireccionLinea() + ", " + dir.getCiudad() + " (" + dir.getCodigoPostal() + ")";
        }
        if (req != null && req.direccionEntregaManual() != null && !req.direccionEntregaManual().isBlank()) {
            return req.direccionEntregaManual().trim();
        }
        return direccionRepo.findByClienteIdClienteOrderByEsPrincipalDescIdDireccionAsc(cliente.getIdCliente())
                .stream().findFirst()
                .map(d -> d.getDireccionLinea() + ", " + d.getCiudad() + " (" + d.getCodigoPostal() + ")")
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "MSG-DIR",
                        "Debes indicar una dirección de entrega para confirmar la orden."));
    }

    private OrdenResponse toResponse(Orden o) {
        List<ItemOrdenResponse> items = o.getItems().stream()
                .map(io -> new ItemOrdenResponse(io.getIdItemOrden(), io.getProducto().getIdProducto(),
                        io.getProducto().getSku(), io.getProducto().getNombre(),
                        io.getCantidad(), io.getPrecioUnitario(), io.getSubtotal()))
                .toList();
        List<HistorialEstadoResponse> hist = o.getHistorial().stream()
                .map(h -> new HistorialEstadoResponse(h.getIdHistorial(), h.getEstadoAnterior(),
                        h.getEstadoNuevo(), h.getCambiadoPor().getNombreCompleto(),
                        h.getFechaCambio(), h.getObservacion()))
                .toList();
        return new OrdenResponse(o.getIdOrden(), o.getCodigoOrden(), o.getCliente().getIdCliente(),
                o.getCliente().getNombreCompleto(), o.getCliente().getCorreo(), o.getFechaOrden(),
                o.getEstadoActual(), o.getDireccionEntrega(), o.getSubtotal(), o.getImpuestos(),
                o.getTotal(), items, hist);
    }
}
