package com.nexoshop.ecommerce.service;

import com.nexoshop.ecommerce.dto.CarritoOrdenDtos.*;
import com.nexoshop.ecommerce.entity.*;
import com.nexoshop.ecommerce.exception.ApiException;
import com.nexoshop.ecommerce.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class CarritoService {
    private final CarritoRepository carritoRepo;
    private final ItemCarritoRepository itemRepo;
    private final ProductoRepository productoRepo;
    private final AuthClienteService authClienteService;
    private final BigDecimal taxRate;

    public CarritoService(CarritoRepository carritoRepo,
                          ItemCarritoRepository itemRepo,
                          ProductoRepository productoRepo,
                          AuthClienteService authClienteService,
                          @Value("${app.tax-rate:0.16}") BigDecimal taxRate) {
        this.carritoRepo = carritoRepo;
        this.itemRepo = itemRepo;
        this.productoRepo = productoRepo;
        this.authClienteService = authClienteService;
        this.taxRate = taxRate;
    }

    @Transactional
    public Carrito obtenerOCrearCarrito(Cliente cliente) {
        return carritoRepo.findByClienteIdCliente(cliente.getIdCliente()).orElseGet(() -> {
            Carrito c = new Carrito();
            c.setCliente(cliente);
            return carritoRepo.save(c);
        });
    }

    @Transactional(readOnly = true)
    public CarritoResponse verCarrito(String correo) {
        Cliente cliente = authClienteService.obtenerPorCorreo(correo);
        Carrito carrito = carritoRepo.findByClienteIdCliente(cliente.getIdCliente()).orElse(null);
        if (carrito == null) {
            return new CarritoResponse(null, 0, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, false, List.of());
        }
        return toResponse(carrito);
    }

    @Transactional
    public CarritoResponse agregarItem(String correo, AgregarItemRequest req) {
        Cliente cliente = authClienteService.obtenerPorCorreo(correo);
        Carrito carrito = obtenerOCrearCarrito(cliente);
        Producto prod = productoRepo.findById(req.idProducto())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Producto no encontrado."));

        if (!Boolean.TRUE.equals(prod.getActivo()) || prod.getStock() <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MSG-06",
                    "Este producto se encuentra agotado y no puede agregarse al carrito.");
        }

        ItemCarrito item = itemRepo.findByCarritoIdCarritoAndProductoIdProducto(carrito.getIdCarrito(), prod.getIdProducto())
                .orElse(null);
        int nuevaCantidad = (item == null ? 0 : item.getCantidad()) + req.cantidad();
        if (nuevaCantidad > prod.getStock()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MSG-07",
                    "Solo quedan " + prod.getStock() + " unidades disponibles de este producto.");
        }

        if (item == null) {
            item = new ItemCarrito();
            item.setCarrito(carrito);
            item.setProducto(prod);
            item.setCantidad(nuevaCantidad);
            carrito.getItems().add(item);
        } else {
            item.setCantidad(nuevaCantidad);
        }
        carrito.setFechaActualizacion(LocalDateTime.now());
        carritoRepo.save(carrito);
        return toResponse(carrito);
    }

    @Transactional
    public CarritoResponse actualizarCantidad(String correo, Long idItemCarrito, ActualizarCantidadRequest req) {
        Cliente cliente = authClienteService.obtenerPorCorreo(correo);
        ItemCarrito item = itemRepo.findByIdItemCarritoAndCarritoClienteIdCliente(idItemCarrito, cliente.getIdCliente())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Ítem de carrito no encontrado."));
        Producto prod = item.getProducto();
        if (!Boolean.TRUE.equals(prod.getActivo()) || prod.getStock() <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MSG-06", "Este producto se encuentra agotado.");
        }
        if (req.cantidad() > prod.getStock()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MSG-07",
                    "Solo quedan " + prod.getStock() + " unidades disponibles de este producto.");
        }
        item.setCantidad(req.cantidad());
        item.getCarrito().setFechaActualizacion(LocalDateTime.now());
        itemRepo.save(item);
        return toResponse(item.getCarrito());
    }

    @Transactional
    public CarritoResponse eliminarItem(String correo, Long idItemCarrito) {
        Cliente cliente = authClienteService.obtenerPorCorreo(correo);
        ItemCarrito item = itemRepo.findByIdItemCarritoAndCarritoClienteIdCliente(idItemCarrito, cliente.getIdCliente())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Ítem de carrito no encontrado."));
        Carrito carrito = item.getCarrito();
        carrito.getItems().remove(item);
        itemRepo.delete(item);
        carrito.setFechaActualizacion(LocalDateTime.now());
        return toResponse(carritoRepo.save(carrito));
    }

    @Transactional
    public CarritoResponse vaciarCarrito(String correo) {
        Cliente cliente = authClienteService.obtenerPorCorreo(correo);
        Carrito carrito = obtenerOCrearCarrito(cliente);
        carrito.getItems().clear();
        carrito.setFechaActualizacion(LocalDateTime.now());
        return toResponse(carritoRepo.save(carrito));
    }

    @Transactional
    public CarritoResponse fusionarCarrito(String correo, List<AgregarItemRequest> itemsVisitante) {
        Cliente cliente = authClienteService.obtenerPorCorreo(correo);
        Carrito carrito = obtenerOCrearCarrito(cliente);
        for (AgregarItemRequest req : itemsVisitante) {
            productoRepo.findById(req.idProducto()).ifPresent(prod -> {
                if (Boolean.TRUE.equals(prod.getActivo()) && prod.getStock() > 0) {
                    ItemCarrito existing = itemRepo.findByCarritoIdCarritoAndProductoIdProducto(
                            carrito.getIdCarrito(), prod.getIdProducto()).orElse(null);
                    int total = Math.min(prod.getStock(), (existing == null ? 0 : existing.getCantidad()) + req.cantidad());
                    if (existing == null) {
                        ItemCarrito nuevo = new ItemCarrito();
                        nuevo.setCarrito(carrito);
                        nuevo.setProducto(prod);
                        nuevo.setCantidad(total);
                        carrito.getItems().add(nuevo);
                    } else {
                        existing.setCantidad(total);
                    }
                }
            });
        }
        carrito.setFechaActualizacion(LocalDateTime.now());
        return toResponse(carritoRepo.save(carrito));
    }

    public CarritoResponse toResponse(Carrito carrito) {
        List<ItemCarritoResponse> itemsResp = carrito.getItems().stream().map(ic -> {
            Producto p = ic.getProducto();
            BigDecimal sub = p.getPrecio().multiply(BigDecimal.valueOf(ic.getCantidad()));
            boolean alerta = !Boolean.TRUE.equals(p.getActivo()) || ic.getCantidad() > p.getStock();
            return new ItemCarritoResponse(ic.getIdItemCarrito(), p.getIdProducto(), p.getSku(),
                    p.getNombre(), p.getImagenUrl(), p.getPrecio(), ic.getCantidad(), p.getStock(), sub, alerta);
        }).toList();

        int totalUnidades = itemsResp.stream().mapToInt(ItemCarritoResponse::cantidad).sum();
        BigDecimal subtotal = itemsResp.stream().map(ItemCarritoResponse::subtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add).setScale(2, RoundingMode.HALF_UP);
        BigDecimal impuestos = subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(impuestos).setScale(2, RoundingMode.HALF_UP);
        boolean listo = !itemsResp.isEmpty() && itemsResp.stream().noneMatch(ItemCarritoResponse::alertaStock);

        return new CarritoResponse(carrito.getIdCarrito(), totalUnidades, subtotal, impuestos, total, listo, itemsResp);
    }
}
