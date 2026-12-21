package com.nexoshop.ecommerce.controller;

import com.nexoshop.ecommerce.dto.CatalogoDtos.*;
import com.nexoshop.ecommerce.service.ProductoCategoriaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;

@RestController
@Tag(name = "3. Productos y Categorías", description = "Catálogo público facetado, detalle, CRUD administrativo, borrado lógico y KPIs (RF-01..RF-06, RF-25..RF-27)")
public class ProductoController {
    private final ProductoCategoriaService service;

    public ProductoController(ProductoCategoriaService service) {
        this.service = service;
    }

    @GetMapping("/api/categorias")
    @Operation(summary = "Listar categorías activas con conteo de productos")
    public ResponseEntity<List<CategoriaResponse>> listarCategorias() {
        return ResponseEntity.ok(service.listarCategoriasActivas());
    }

    @GetMapping("/api/productos")
    @Operation(summary = "Explorar catálogo público paginado con búsqueda y filtros facetados")
    public ResponseEntity<Page<ProductoResponse>> catalogoPublico(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long idCategoria,
            @RequestParam(required = false) BigDecimal precioMin,
            @RequestParam(required = false) BigDecimal precioMax,
            @RequestParam(defaultValue = "false") boolean soloEnStock,
            Pageable pageable) {
        return ResponseEntity.ok(service.buscarCatalogo(true, q, idCategoria, precioMin, precioMax, soloEnStock, pageable));
    }

    @GetMapping("/api/productos/{idProducto}")
    @Operation(summary = "Consultar detalle completo de un producto activo")
    public ResponseEntity<ProductoResponse> detallePublico(@PathVariable Long idProducto) {
        return ResponseEntity.ok(service.obtenerDetallePublico(idProducto));
    }

    @GetMapping("/api/admin/productos")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Listar todos los productos (activos e inactivos)")
    public ResponseEntity<Page<ProductoResponse>> listarAdmin(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Long idCategoria,
            @RequestParam(required = false) BigDecimal precioMin,
            @RequestParam(required = false) BigDecimal precioMax,
            @RequestParam(defaultValue = "false") boolean soloEnStock,
            Pageable pageable) {
        return ResponseEntity.ok(service.buscarCatalogo(false, q, idCategoria, precioMin, precioMax, soloEnStock, pageable));
    }

    @GetMapping("/api/admin/productos/kpis")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Obtener KPIs de inventario en tiempo real")
    public ResponseEntity<InventarioKpiResponse> kpis() {
        return ResponseEntity.ok(service.obtenerKpisInventario());
    }

    @PostMapping("/api/admin/productos")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Crear nuevo producto")
    public ResponseEntity<ProductoResponse> crearProducto(@Valid @RequestBody ProductoRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crearProducto(req));
    }

    @PutMapping("/api/admin/productos/{idProducto}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Editar producto existente")
    public ResponseEntity<ProductoResponse> editarProducto(@PathVariable Long idProducto, @Valid @RequestBody ProductoRequest req) {
        return ResponseEntity.ok(service.editarProducto(idProducto, req));
    }

    @DeleteMapping("/api/admin/productos/{idProducto}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Desactivar producto (borrado lógico RN-14)")
    public ResponseEntity<ProductoResponse> desactivarProducto(@PathVariable Long idProducto) {
        return ResponseEntity.ok(service.cambiarEstadoActivo(idProducto, false));
    }

    @PatchMapping("/api/admin/productos/{idProducto}/activar")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Reactivar producto previamente desactivado")
    public ResponseEntity<ProductoResponse> activarProducto(@PathVariable Long idProducto) {
        return ResponseEntity.ok(service.cambiarEstadoActivo(idProducto, true));
    }

    @GetMapping("/api/admin/categorias")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Listar todas las categorías (activas e inactivas)")
    public ResponseEntity<List<CategoriaResponse>> listarCategoriasAdmin() {
        return ResponseEntity.ok(service.listarTodasCategoriasAdmin());
    }

    @PostMapping("/api/admin/categorias")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Crear nueva categoría")
    public ResponseEntity<CategoriaResponse> crearCategoria(@Valid @RequestBody CategoriaRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crearCategoria(req));
    }

    @PutMapping("/api/admin/categorias/{idCategoria}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Editar nombre, slug o estado de una categoría")
    public ResponseEntity<CategoriaResponse> editarCategoria(@PathVariable Long idCategoria, @Valid @RequestBody CategoriaRequest req) {
        return ResponseEntity.ok(service.editarCategoria(idCategoria, req));
    }

    @PatchMapping("/api/admin/categorias/{idCategoria}/estado")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Activar o desactivar categoría")
    public ResponseEntity<CategoriaResponse> cambiarEstadoCategoria(@PathVariable Long idCategoria, @RequestParam boolean activa) {
        return ResponseEntity.ok(service.cambiarEstadoCategoria(idCategoria, activa));
    }
}
