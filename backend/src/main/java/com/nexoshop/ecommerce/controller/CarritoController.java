package com.nexoshop.ecommerce.controller;

import com.nexoshop.ecommerce.dto.CarritoOrdenDtos.*;
import com.nexoshop.ecommerce.service.CarritoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/carrito")
@Tag(name = "4. Carrito de Compras", description = "Gestión del carrito persistente, validación de stock, fusión y totales (RF-13..RF-18)")
public class CarritoController {
    private final CarritoService service;

    public CarritoController(CarritoService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Consultar carrito actual con subtotales, impuestos y alertas de stock")
    public ResponseEntity<CarritoResponse> verCarrito(Authentication auth) {
        return ResponseEntity.ok(service.verCarrito(auth.getName()));
    }

    @PostMapping("/items")
    @Operation(summary = "Agregar producto al carrito (acumula si ya existe y valida stock)")
    public ResponseEntity<CarritoResponse> agregarItem(Authentication auth, @Valid @RequestBody AgregarItemRequest req) {
        return ResponseEntity.ok(service.agregarItem(auth.getName(), req));
    }

    @PutMapping("/items/{idItemCarrito}")
    @Operation(summary = "Actualizar cantidad de un ítem del carrito")
    public ResponseEntity<CarritoResponse> actualizarCantidad(Authentication auth,
                                                              @PathVariable Long idItemCarrito,
                                                              @Valid @RequestBody ActualizarCantidadRequest req) {
        return ResponseEntity.ok(service.actualizarCantidad(auth.getName(), idItemCarrito, req));
    }

    @DeleteMapping("/items/{idItemCarrito}")
    @Operation(summary = "Eliminar un ítem del carrito")
    public ResponseEntity<CarritoResponse> eliminarItem(Authentication auth, @PathVariable Long idItemCarrito) {
        return ResponseEntity.ok(service.eliminarItem(auth.getName(), idItemCarrito));
    }

    @DeleteMapping
    @Operation(summary = "Vaciar completamente el carrito")
    public ResponseEntity<CarritoResponse> vaciar(Authentication auth) {
        return ResponseEntity.ok(service.vaciarCarrito(auth.getName()));
    }

    @PostMapping("/fusionar")
    @Operation(summary = "Fusionar ítems de carrito visitante al iniciar sesión")
    public ResponseEntity<CarritoResponse> fusionar(Authentication auth, @RequestBody List<@Valid AgregarItemRequest> items) {
        return ResponseEntity.ok(service.fusionarCarrito(auth.getName(), items));
    }
}
