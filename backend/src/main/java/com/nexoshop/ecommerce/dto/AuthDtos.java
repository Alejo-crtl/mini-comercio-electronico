package com.nexoshop.ecommerce.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegisterRequest(
            @NotBlank @Size(min = 3, max = 150) String nombreCompleto,
            @NotBlank @Email @Size(max = 150) String correo,
            @NotBlank @Size(min = 8, max = 100) String password,
            @Size(max = 30) String telefono,
            @Size(max = 255) String direccionLinea,
            @Size(max = 80) String ciudad,
            @Size(max = 20) String codigoPostal
    ) {}

    public record LoginRequest(
            @NotBlank @Email String correo,
            @NotBlank String password
    ) {}

    public record AuthResponse(
            String token,
            String tipo,
            Long idCliente,
            String nombreCompleto,
            String correo,
            String rol
    ) {}

    public record PerfilResponse(
            Long idCliente,
            String nombreCompleto,
            String correo,
            String telefono,
            String rol,
            Boolean activo,
            LocalDateTime fechaRegistro,
            Long totalOrdenes
    ) {}

    public record ActualizarPerfilRequest(
            @NotBlank @Size(min = 3, max = 150) String nombreCompleto,
            @Size(max = 30) String telefono
    ) {}

    public record CambiarPasswordRequest(
            @NotBlank String passwordActual,
            @NotBlank @Size(min = 8, max = 100) String nuevaPassword
    ) {}

    public record DireccionRequest(
            @NotBlank @Size(max = 50) String etiqueta,
            @NotBlank @Size(min = 8, max = 255) String direccionLinea,
            @NotBlank @Size(max = 80) String ciudad,
            @NotBlank @Size(max = 20) String codigoPostal,
            Boolean esPrincipal
    ) {}

    public record DireccionResponse(
            Long idDireccion,
            String etiqueta,
            String direccionLinea,
            String ciudad,
            String codigoPostal,
            Boolean esPrincipal
    ) {}
}
