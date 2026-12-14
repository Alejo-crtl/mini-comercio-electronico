package com.nexoshop.ecommerce.repository;

import com.nexoshop.ecommerce.entity.DireccionEnvio;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DireccionEnvioRepository extends JpaRepository<DireccionEnvio, Long> {
    List<DireccionEnvio> findByClienteIdClienteOrderByEsPrincipalDescIdDireccionAsc(Long idCliente);
    Optional<DireccionEnvio> findByIdDireccionAndClienteIdCliente(Long idDireccion, Long idCliente);
}
