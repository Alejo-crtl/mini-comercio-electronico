package com.nexoshop.ecommerce.repository;

import com.nexoshop.ecommerce.entity.EstadoTicket;
import com.nexoshop.ecommerce.entity.TicketSoporte;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TicketSoporteRepository extends JpaRepository<TicketSoporte, Long> {
    List<TicketSoporte> findByCorreoContactoIgnoreCaseOrderByFechaCreacionDesc(String correoContacto);
    List<TicketSoporte> findAllByOrderByFechaCreacionDesc();
    List<TicketSoporte> findByEstadoOrderByFechaCreacionDesc(EstadoTicket estado);
}
