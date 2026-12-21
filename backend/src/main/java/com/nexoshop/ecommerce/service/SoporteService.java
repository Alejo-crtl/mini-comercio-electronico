package com.nexoshop.ecommerce.service;

import com.nexoshop.ecommerce.dto.SoporteDtos.*;
import com.nexoshop.ecommerce.entity.Cliente;
import com.nexoshop.ecommerce.entity.EstadoTicket;
import com.nexoshop.ecommerce.entity.TicketSoporte;
import com.nexoshop.ecommerce.exception.ApiException;
import com.nexoshop.ecommerce.repository.ClienteRepository;
import com.nexoshop.ecommerce.repository.TicketSoporteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class SoporteService {
    private final TicketSoporteRepository ticketRepo;
    private final ClienteRepository clienteRepo;

    public SoporteService(TicketSoporteRepository ticketRepo, ClienteRepository clienteRepo) {
        this.ticketRepo = ticketRepo;
        this.clienteRepo = clienteRepo;
    }

    @Transactional
    public TicketResponse crearTicket(String correoAutenticado, CrearTicketRequest req) {
        TicketSoporte t = new TicketSoporte();
        String fecha = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String sufijo = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        t.setCodigoTicket("TKT-" + fecha + "-" + sufijo);

        if (correoAutenticado != null) {
            Cliente c = clienteRepo.findByCorreoIgnoreCase(correoAutenticado).orElse(null);
            t.setCliente(c);
        }

        t.setNombreContacto(req.nombreContacto().trim());
        t.setCorreoContacto(req.correoContacto().trim().toLowerCase());
        t.setCategoriaSoporte(req.categoriaSoporte().trim());
        t.setCodigoOrdenRef(req.codigoOrdenRef() != null && !req.codigoOrdenRef().isBlank() ? req.codigoOrdenRef().trim().toUpperCase() : null);
        t.setAsunto(req.asunto().trim());
        t.setMensaje(req.mensaje().trim());
        t.setEstado(EstadoTicket.ABIERTO);
        t.setFechaCreacion(LocalDateTime.now());
        t.setFechaActualizacion(LocalDateTime.now());
        return toResponse(ticketRepo.save(t));
    }

    public List<TicketResponse> listarMisTickets(String correoAutenticado) {
        return ticketRepo.findByCorreoContactoIgnoreCaseOrderByFechaCreacionDesc(correoAutenticado)
                .stream().map(this::toResponse).toList();
    }

    public List<TicketResponse> listarTicketsAdmin(EstadoTicket estado) {
        List<TicketSoporte> list = estado != null
                ? ticketRepo.findByEstadoOrderByFechaCreacionDesc(estado)
                : ticketRepo.findAllByOrderByFechaCreacionDesc();
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional
    public TicketResponse actualizarTicketAdmin(Long idTicket, ActualizarTicketRequest req) {
        TicketSoporte t = ticketRepo.findById(idTicket)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "MSG-404", "Ticket de soporte no encontrado."));
        t.setEstado(req.estado());
        if (req.respuestaAdmin() != null) {
            t.setRespuestaAdmin(req.respuestaAdmin().trim());
        }
        t.setFechaActualizacion(LocalDateTime.now());
        return toResponse(ticketRepo.save(t));
    }

    private TicketResponse toResponse(TicketSoporte t) {
        return new TicketResponse(
                t.getIdTicket(), t.getCodigoTicket(), t.getNombreContacto(), t.getCorreoContacto(),
                t.getCategoriaSoporte(), t.getCodigoOrdenRef(), t.getAsunto(), t.getMensaje(),
                t.getEstado(), t.getRespuestaAdmin(), t.getFechaCreacion(), t.getFechaActualizacion()
        );
    }
}
