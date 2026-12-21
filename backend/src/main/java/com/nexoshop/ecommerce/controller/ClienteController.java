package com.nexoshop.ecommerce.controller;

import com.nexoshop.ecommerce.dto.AuthDtos.*;
import com.nexoshop.ecommerce.service.AuthClienteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@Tag(name = "2. Clientes y Direcciones", description = "Perfil, cambio de contraseña, libreta de direcciones y consulta administrativa (RF-10, RF-11, RF-12, RF-28)")
public class ClienteController {
    private final AuthClienteService service;

    public ClienteController(AuthClienteService service) {
        this.service = service;
    }

    @GetMapping("/api/clientes/perfil")
    @Operation(summary = "Consultar perfil del cliente autenticado")
    public ResponseEntity<PerfilResponse> miPerfil(Authentication auth) {
        return ResponseEntity.ok(service.obtenerPerfil(auth.getName()));
    }

    @PutMapping("/api/clientes/perfil")
    @Operation(summary = "Actualizar datos personales del cliente autenticado")
    public ResponseEntity<PerfilResponse> actualizarPerfil(Authentication auth, @Valid @RequestBody ActualizarPerfilRequest req) {
        return ResponseEntity.ok(service.actualizarPerfil(auth.getName(), req));
    }

    @PatchMapping("/api/clientes/perfil/password")
    @Operation(summary = "Cambiar contraseña del cliente autenticado")
    public ResponseEntity<Void> cambiarPassword(Authentication auth, @Valid @RequestBody CambiarPasswordRequest req) {
        service.cambiarPassword(auth.getName(), req);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/clientes/direcciones")
    @Operation(summary = "Listar direcciones de envío del cliente autenticado")
    public ResponseEntity<List<DireccionResponse>> listarDirecciones(Authentication auth) {
        return ResponseEntity.ok(service.listarDirecciones(auth.getName()));
    }

    @PostMapping("/api/clientes/direcciones")
    @Operation(summary = "Agregar nueva dirección de envío")
    public ResponseEntity<DireccionResponse> crearDireccion(Authentication auth, @Valid @RequestBody DireccionRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crearDireccion(auth.getName(), req));
    }

    @DeleteMapping("/api/clientes/direcciones/{idDireccion}")
    @Operation(summary = "Eliminar dirección de envío propia")
    public ResponseEntity<Void> eliminarDireccion(Authentication auth, @PathVariable Long idDireccion) {
        service.eliminarDireccion(auth.getName(), idDireccion);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/admin/clientes")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "[ADMIN] Listar y buscar clientes registrados")
    public ResponseEntity<Page<PerfilResponse>> listarAdmin(@RequestParam(required = false) String q, Pageable pageable) {
        return ResponseEntity.ok(service.listarClientesAdmin(q, pageable));
    }
}
