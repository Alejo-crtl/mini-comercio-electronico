package com.nexoshop.ecommerce.controller;

import com.nexoshop.ecommerce.dto.AuthDtos.*;
import com.nexoshop.ecommerce.service.AuthClienteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "1. Autenticación", description = "Registro de nuevos clientes e inicio de sesión con JWT (RF-07, RF-08)")
public class AuthController {
    private final AuthClienteService authService;

    public AuthController(AuthClienteService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @Operation(summary = "Registrar nuevo cliente", description = "Crea una cuenta con rol CLIENTE, inicializa su carrito 1:1 y devuelve token JWT.")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registrar(req));
    }

    @PostMapping("/login")
    @Operation(summary = "Iniciar sesión", description = "Autentica a un Cliente o Administrador mediante correo y contraseña y devuelve token JWT.")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }
}
