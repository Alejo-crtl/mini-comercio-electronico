package com.nexoshop.ecommerce.repository;

import com.nexoshop.ecommerce.entity.HistorialEstadoOrden;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface HistorialEstadoOrdenRepository extends JpaRepository<HistorialEstadoOrden, Long> {
    List<HistorialEstadoOrden> findByOrdenIdOrdenOrderByFechaCambioAsc(Long idOrden);
}
