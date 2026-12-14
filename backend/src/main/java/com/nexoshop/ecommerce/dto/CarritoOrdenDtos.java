package com.nexoshop.ecommerce.dto;

import com.nexoshop.ecommerce.entity.EstadoOrden;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public final class CarritoOrdenDtos {
    private CarritoOrdenDtos() {}

    public record AgregarItemRequest(
            @NotNull Long idProducto,
            @NotNull @Min(1) Integer cantidad
    ) {}

    public record ActualizarCantidadRequest(
            @NotNull @Min(1) Integer cantidad
    ) {}

    public record ItemCarritoResponse(
            Long idItemCarrito,
            Long idProducto,
            String sku,
            String nombreProducto,
            String imagenUrl,
            BigDecimal precioUnitario,
            Integer cantidad,
            Integer stockDisponible,
            BigDecimal subtotal,
            boolean alertaStock
    ) {}

    public record CarritoResponse(
            Long idCarrito,
            int totalUnidades,
            BigDecimal subtotal,
            BigDecimal impuestos,
            BigDecimal total,
            boolean listoParaCheckout,
            List<ItemCarritoResponse> items
    ) {}

    public record CheckoutRequest(
            Long idDireccion,
            @Size(max = 255) String direccionEntregaManual
    ) {}

    public record CambiarEstadoRequest(
            @NotNull EstadoOrden nuevoEstado,
            @Size(max = 255) String observacion
    ) {}

    public record ItemOrdenResponse(
            Long idItemOrden,
            Long idProducto,
            String sku,
            String nombreProducto,
            Integer cantidad,
            BigDecimal precioUnitario,
            BigDecimal subtotal
    ) {}

    public record HistorialEstadoResponse(
            Long idHistorial,
            EstadoOrden estadoAnterior,
            EstadoOrden estadoNuevo,
            String cambiadoPor,
            LocalDateTime fechaCambio,
            String observacion
    ) {}

    public record OrdenResponse(
            Long idOrden,
            String codigoOrden,
            Long idCliente,
            String clienteNombre,
            String clienteCorreo,
            LocalDateTime fechaOrden,
            EstadoOrden estadoActual,
            String direccionEntrega,
            BigDecimal subtotal,
            BigDecimal impuestos,
            BigDecimal total,
            List<ItemOrdenResponse> items,
            List<HistorialEstadoResponse> historial
    ) {}
}
