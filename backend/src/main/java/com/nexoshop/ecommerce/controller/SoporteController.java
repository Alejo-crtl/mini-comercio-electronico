package com.nexoshop.ecommerce.controller;

import com.nexoshop.ecommerce.dto.SoporteDtos.*;
import com.nexoshop.ecommerce.entity.EstadoTicket;
import com.nexoshop.ecommerce.service.SoporteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@Tag(name = "6. Soporte al Cliente", description = "Centro de ayuda, radicación de tickets de soporte y gestión administrativa")
public class SoporteController {
    private final SoporteService service;

    public SoporteController(SoporteService service) {
        this.service = service;
    }

    @PostMapping("/api/soporte/tickets")
    @Operation(summary = "Radicar un nuevo ticket de soporte (público o autenticado)")
    public ResponseEntity<TicketResponse> crearTicket(Authentication auth, @Valid @RequestBody CrearTicketRequest req) {
        String correo = auth != null ? auth.getName() : null;
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crearTicket(correo, req));
    }

    @GetMapping("/api/soporte/mis-tickets")
    @Operation(summary = "Consultar historial de tickets del cliente autenticado")
    public ResponseEntity<List<TicketResponse>> misTickets(Authentication auth) {
        return ResponseEntity.ok(service.listarMisTickets(auth.getName()));
    }

    @GetMapping("/api/admin/soporte/tickets")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Listar todos los tickets de soporte con filtro opcional por estado")
    public ResponseEntity<List<TicketResponse>> listarAdmin(@RequestParam(required = false) EstadoTicket estado) {
        return ResponseEntity.ok(service.listarTicketsAdmin(estado));
    }

    @PatchMapping("/api/admin/soporte/tickets/{idTicket}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Responder y actualizar estado de un ticket de soporte")
    public ResponseEntity<TicketResponse> actualizarAdmin(@PathVariable Long idTicket, @Valid @RequestBody ActualizarTicketRequest req) {
        return ResponseEntity.ok(service.actualizarTicketAdmin(idTicket, req));
    }
}
