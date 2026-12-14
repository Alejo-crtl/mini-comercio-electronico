package com.nexoshop.ecommerce.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public final class CatalogoDtos {
    private CatalogoDtos() {}

    public record CategoriaRequest(
            @NotBlank @Size(min = 2, max = 80) String nombre,
            @NotBlank @Size(min = 2, max = 100) String slug,
            Boolean activa
    ) {}

    public record CategoriaResponse(
            Long idCategoria,
            String nombre,
            String slug,
            Boolean activa,
            long productosActivos
    ) {}

    public record ProductoRequest(
            @NotNull Long idCategoria,
            @NotBlank @Size(min = 3, max = 40) String sku,
            @NotBlank @Size(min = 3, max = 150) String nombre,
            String descripcion,
            @NotNull @DecimalMin(value = "0.01", message = "El precio unitario debe ser estrictamente mayor a 0.00.") BigDecimal precio,
            @NotNull @Min(value = 0, message = "El stock no puede ser un número negativo.") Integer stock,
            @Size(max = 500) String imagenUrl,
            Boolean activo
    ) {}

    public record ProductoResponse(
            Long idProducto,
            Long idCategoria,
            String categoriaNombre,
            String sku,
            String nombre,
            String descripcion,
            BigDecimal precio,
            Integer stock,
            String estadoStock,
            String imagenUrl,
            Boolean activo,
            LocalDateTime fechaCreacion
    ) {}

    public record InventarioKpiResponse(
            long totalProductos,
            long activos,
            long inactivos,
            long stockBajo,
            long agotados,
            long unidadesTotales,
            BigDecimal valorInventario
    ) {}
}
