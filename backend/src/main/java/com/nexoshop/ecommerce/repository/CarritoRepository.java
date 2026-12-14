package com.nexoshop.ecommerce.repository;

import com.nexoshop.ecommerce.entity.Carrito;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CarritoRepository extends JpaRepository<Carrito, Long> {
    Optional<Carrito> findByClienteIdCliente(Long idCliente);
}
