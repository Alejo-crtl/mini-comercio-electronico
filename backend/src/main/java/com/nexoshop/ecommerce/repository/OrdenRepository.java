package com.nexoshop.ecommerce.repository;

import com.nexoshop.ecommerce.entity.EstadoOrden;
import com.nexoshop.ecommerce.entity.Orden;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;

public interface OrdenRepository extends JpaRepository<Orden, Long> {
    long countByClienteIdCliente(Long idCliente);

    @Query("""
        SELECT o FROM Orden o
        WHERE o.cliente.idCliente = :idCliente
          AND (:estado IS NULL OR o.estadoActual = :estado)
        ORDER BY o.fechaOrden DESC
        """)
    Page<Orden> findMias(@Param("idCliente") Long idCliente, @Param("estado") EstadoOrden estado, Pageable pageable);

    @Query("""
        SELECT o FROM Orden o
        WHERE (:estado IS NULL OR o.estadoActual = :estado)
          AND (:q IS NULL OR :q = '' OR LOWER(o.codigoOrden) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(o.cliente.nombreCompleto) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(o.cliente.correo) LIKE LOWER(CONCAT('%', :q, '%')))
          AND (:desde IS NULL OR o.fechaOrden >= :desde)
          AND (:hasta IS NULL OR o.fechaOrden <= :hasta)
        ORDER BY o.fechaOrden DESC
        """)
    Page<Orden> buscarAdmin(
            @Param("estado") EstadoOrden estado,
            @Param("q") String q,
            @Param("desde") LocalDateTime desde,
            @Param("hasta") LocalDateTime hasta,
            Pageable pageable);
}
