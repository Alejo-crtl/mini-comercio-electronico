package com.nexoshop.ecommerce.service;

import com.nexoshop.ecommerce.dto.CatalogoDtos.*;
import com.nexoshop.ecommerce.entity.Categoria;
import com.nexoshop.ecommerce.entity.Producto;
import com.nexoshop.ecommerce.exception.ApiException;
import com.nexoshop.ecommerce.repository.CategoriaRepository;
import com.nexoshop.ecommerce.repository.ProductoRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.util.List;

@Service
public class ProductoCategoriaService {
    private final ProductoRepository productoRepo;
    private final CategoriaRepository categoriaRepo;

    public ProductoCategoriaService(ProductoRepository productoRepo, CategoriaRepository categoriaRepo) {
        this.productoRepo = productoRepo;
        this.categoriaRepo = categoriaRepo;
    }

    public List<CategoriaResponse> listarCategoriasActivas() {
        return categoriaRepo.findByActivaTrueOrderByNombreAsc().stream()
                .map(c -> new CategoriaResponse(c.getIdCategoria(), c.getNombre(), c.getSlug(), c.getActiva(),
                        productoRepo.countByCategoriaIdCategoriaAndActivoTrue(c.getIdCategoria())))
                .toList();
    }

    public List<CategoriaResponse> listarTodasCategoriasAdmin() {
        return categoriaRepo.findAllByOrderByNombreAsc().stream()
                .map(c -> new CategoriaResponse(c.getIdCategoria(), c.getNombre(), c.getSlug(), c.getActiva(),
                        productoRepo.countByCategoriaIdCategoriaAndActivoTrue(c.getIdCategoria())))
                .toList();
    }

    @Transactional
    public CategoriaResponse crearCategoria(CategoriaRequest req) {
        String nombre = req.nombre().trim();
        String slug = normalizarSlug(req.slug() != null && !req.slug().isBlank() ? req.slug() : nombre);
        if (categoriaRepo.existsByNombreIgnoreCase(nombre) || categoriaRepo.existsBySlugIgnoreCase(slug)) {
            throw new ApiException(HttpStatus.CONFLICT, "MSG-CAT", "Ya existe una categoría con ese nombre o slug.");
        }
        Categoria c = new Categoria();
        c.setNombre(nombre);
        c.setSlug(slug);
        c.setActiva(req.activa() == null || req.activa());
        c = categoriaRepo.save(c);
        return new CategoriaResponse(c.getIdCategoria(), c.getNombre(), c.getSlug(), c.getActiva(), 0);
    }

    @Transactional
    public CategoriaResponse editarCategoria(Long idCategoria, CategoriaRequest req) {
        Categoria c = categoriaRepo.findById(idCategoria)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Categoría no encontrada."));
        String nombre = req.nombre().trim();
        String slug = normalizarSlug(req.slug() != null && !req.slug().isBlank() ? req.slug() : nombre);
        if (categoriaRepo.existsByNombreIgnoreCaseAndIdCategoriaNot(nombre, idCategoria)
                || categoriaRepo.existsBySlugIgnoreCaseAndIdCategoriaNot(slug, idCategoria)) {
            throw new ApiException(HttpStatus.CONFLICT, "MSG-CAT", "Ya existe otra categoría con ese nombre o slug.");
        }
        c.setNombre(nombre);
        c.setSlug(slug);
        if (req.activa() != null) {
            c.setActiva(req.activa());
        }
        c = categoriaRepo.save(c);
        return new CategoriaResponse(c.getIdCategoria(), c.getNombre(), c.getSlug(), c.getActiva(),
                productoRepo.countByCategoriaIdCategoriaAndActivoTrue(c.getIdCategoria()));
    }

    @Transactional
    public CategoriaResponse cambiarEstadoCategoria(Long idCategoria, boolean activa) {
        Categoria c = categoriaRepo.findById(idCategoria)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Categoría no encontrada."));
        c.setActiva(activa);
        c = categoriaRepo.save(c);
        return new CategoriaResponse(c.getIdCategoria(), c.getNombre(), c.getSlug(), c.getActiva(),
                productoRepo.countByCategoriaIdCategoriaAndActivoTrue(c.getIdCategoria()));
    }

    private String normalizarSlug(String raw) {
        String normalized = java.text.Normalizer.normalize(raw.trim().toLowerCase(), java.text.Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        return normalized.isEmpty() ? "categoria" : normalized;
    }

    public Page<ProductoResponse> buscarCatalogo(boolean soloActivos, String q, Long idCategoria,
                                                 BigDecimal precioMin, BigDecimal precioMax,
                                                 boolean soloEnStock, Pageable pageable) {
        if (precioMin != null && precioMax != null && precioMin.compareTo(precioMax) > 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MSG-PRICE", "El precio mínimo no puede ser mayor al máximo.");
        }
        return productoRepo.buscarConFiltros(soloActivos, q, idCategoria, precioMin, precioMax, soloEnStock, pageable)
                .map(this::toResponse);
    }

    public ProductoResponse obtenerDetallePublico(Long idProducto) {
        Producto p = productoRepo.findById(idProducto)
                .filter(Producto::getActivo)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Producto no encontrado o inactivo."));
        return toResponse(p);
    }

    @Transactional
    public ProductoResponse crearProducto(ProductoRequest req) {
        if (productoRepo.existsBySkuIgnoreCase(req.sku().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "MSG-SKU", "Ya existe un producto con el SKU indicado.");
        }
        Categoria cat = categoriaRepo.findById(req.idCategoria())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Categoría no encontrada."));
        Producto p = new Producto();
        applyRequest(p, req, cat);
        return toResponse(productoRepo.save(p));
    }

    @Transactional
    public ProductoResponse editarProducto(Long idProducto, ProductoRequest req) {
        Producto p = productoRepo.findById(idProducto)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Producto no encontrado."));
        Categoria cat = categoriaRepo.findById(req.idCategoria())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Categoría no encontrada."));
        applyRequest(p, req, cat);
        return toResponse(productoRepo.save(p));
    }

    @Transactional
    public ProductoResponse cambiarEstadoActivo(Long idProducto, boolean activo) {
        Producto p = productoRepo.findById(idProducto)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Producto no encontrado."));
        p.setActivo(activo);
        return toResponse(productoRepo.save(p));
    }

    public InventarioKpiResponse obtenerKpisInventario() {
        List<Producto> todos = productoRepo.findAll();
        long activos = todos.stream().filter(Producto::getActivo).count();
        long inactivos = todos.size() - activos;
        long stockBajo = todos.stream().filter(p -> p.getActivo() && p.getStock() > 0 && p.getStock() <= 5).count();
        long agotados = todos.stream().filter(p -> p.getActivo() && p.getStock() == 0).count();
        long unidades = todos.stream().mapToLong(Producto::getStock).sum();
        BigDecimal valor = todos.stream()
                .map(p -> p.getPrecio().multiply(BigDecimal.valueOf(p.getStock())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new InventarioKpiResponse(todos.size(), activos, inactivos, stockBajo, agotados, unidades, valor);
    }

    private void applyRequest(Producto p, ProductoRequest req, Categoria cat) {
        p.setCategoria(cat);
        p.setSku(req.sku().trim().toUpperCase());
        p.setNombre(req.nombre().trim());
        p.setDescripcion(req.descripcion());
        p.setPrecio(req.precio());
        p.setStock(req.stock());
        p.setImagenUrl(req.imagenUrl());
        p.setActivo(req.activo() == null ? true : req.activo());
    }

    private ProductoResponse toResponse(Producto p) {
        String estadoStock = p.getStock() == 0 ? "AGOTADO" : (p.getStock() <= 5 ? "STOCK_BAJO" : "DISPONIBLE");
        return new ProductoResponse(
                p.getIdProducto(), p.getCategoria().getIdCategoria(), p.getCategoria().getNombre(),
                p.getSku(), p.getNombre(), p.getDescripcion(), p.getPrecio(), p.getStock(),
                estadoStock, p.getImagenUrl(), p.getActivo(), p.getFechaCreacion());
    }
}
