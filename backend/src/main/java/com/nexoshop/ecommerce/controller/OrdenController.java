package com.nexoshop.ecommerce.controller;

import com.nexoshop.ecommerce.dto.CarritoOrdenDtos.*;
import com.nexoshop.ecommerce.entity.EstadoOrden;
import com.nexoshop.ecommerce.service.OrdenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;

@RestController
@Tag(name = "5. Órdenes y Checkout", description = "Checkout transaccional ACID, historial del cliente, gestión de estados y auditoría (RF-19..RF-24, RF-30)")
public class OrdenController {
    private final OrdenService service;

    public OrdenController(OrdenService service) {
        this.service = service;
    }

    @PostMapping("/api/ordenes/checkout")
    @Operation(summary = "Confirmar orden desde el carrito (transacción ACID, congela precios y descuenta stock)")
    public ResponseEntity<OrdenResponse> checkout(Authentication auth, @RequestBody(required = false) @Valid CheckoutRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.confirmarCheckout(auth.getName(), req));
    }

    @GetMapping("/api/ordenes/mias")
    @Operation(summary = "Consultar historial de órdenes del cliente autenticado")
    public ResponseEntity<Page<OrdenResponse>> misOrdenes(Authentication auth,
                                                          @RequestParam(required = false) EstadoOrden estado,
                                                          Pageable pageable) {
        return ResponseEntity.ok(service.listarMias(auth.getName(), estado, pageable));
    }

    @GetMapping("/api/ordenes/{idOrden}")
    @Operation(summary = "Consultar detalle histórico y auditoría de una orden")
    public ResponseEntity<OrdenResponse> detalle(Authentication auth, @PathVariable Long idOrden) {
        return ResponseEntity.ok(service.obtenerDetalle(auth.getName(), idOrden));
    }

    @GetMapping("/api/admin/ordenes")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Listar y filtrar todas las órdenes de la tienda")
    public ResponseEntity<Page<OrdenResponse>> listarAdmin(
            @RequestParam(required = false) EstadoOrden estado,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime hasta,
            Pageable pageable) {
        return ResponseEntity.ok(service.listarAdmin(estado, q, desde, hasta, pageable));
    }

    @PatchMapping("/api/admin/ordenes/{idOrden}/estado")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Actualizar estado de orden (repone stock automáticamente si se cancela)")
    public ResponseEntity<OrdenResponse> cambiarEstado(Authentication auth,
                                                       @PathVariable Long idOrden,
                                                       @Valid @RequestBody CambiarEstadoRequest req) {
        return ResponseEntity.ok(service.cambiarEstadoAdmin(auth.getName(), idOrden, req));
    }
}
