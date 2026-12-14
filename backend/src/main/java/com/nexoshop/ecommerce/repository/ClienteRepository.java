package com.nexoshop.ecommerce.repository;

import com.nexoshop.ecommerce.entity.Cliente;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface ClienteRepository extends JpaRepository<Cliente, Long> {
    Optional<Cliente> findByCorreoIgnoreCase(String correo);
    boolean existsByCorreoIgnoreCase(String correo);

    @Query("""
        SELECT c FROM Cliente c
        WHERE (:q IS NULL OR :q = '' OR LOWER(c.nombreCompleto) LIKE LOWER(CONCAT('%', :q, '%'))
               OR LOWER(c.correo) LIKE LOWER(CONCAT('%', :q, '%')))
        """)
    Page<Cliente> buscarClientes(@Param("q") String q, Pageable pageable);
}
