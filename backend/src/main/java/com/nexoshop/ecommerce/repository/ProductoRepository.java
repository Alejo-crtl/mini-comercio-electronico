package com.nexoshop.ecommerce.repository;

import com.nexoshop.ecommerce.entity.Producto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    boolean existsBySkuIgnoreCase(String sku);
    long countByCategoriaIdCategoriaAndActivoTrue(Long idCategoria);

    @Query("""
        SELECT p FROM Producto p
        WHERE (:soloActivos = false OR p.activo = true)
          AND (:q IS NULL OR :q = '' OR LOWER(p.nombre) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(p.descripcion) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :q, '%')))
          AND (:idCategoria IS NULL OR p.categoria.idCategoria = :idCategoria)
          AND (:precioMin IS NULL OR p.precio >= :precioMin)
          AND (:precioMax IS NULL OR p.precio <= :precioMax)
          AND (:soloEnStock = false OR p.stock > 0)
        """)
    Page<Producto> buscarConFiltros(
            @Param("soloActivos") boolean soloActivos,
            @Param("q") String q,
            @Param("idCategoria") Long idCategoria,
            @Param("precioMin") BigDecimal precioMin,
            @Param("precioMax") BigDecimal precioMax,
            @Param("soloEnStock") boolean soloEnStock,
            Pageable pageable);
}
