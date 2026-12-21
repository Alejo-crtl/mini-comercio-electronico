package com.nexoshop.ecommerce.dto;

import com.nexoshop.ecommerce.entity.EstadoTicket;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

public final class SoporteDtos {
    private SoporteDtos() {}

    public record CrearTicketRequest(
            @NotBlank @Size(min = 3, max = 150) String nombreContacto,
            @NotBlank @Email @Size(max = 150) String correoContacto,
            @NotBlank @Size(min = 3, max = 50) String categoriaSoporte,
            @Size(max = 40) String codigoOrdenRef,
            @NotBlank @Size(min = 4, max = 180) String asunto,
            @NotBlank @Size(min = 10, max = 2000) String mensaje
    ) {}

    public record ActualizarTicketRequest(
            @NotNull EstadoTicket estado,
            @Size(max = 2000) String respuestaAdmin
    ) {}

    public record TicketResponse(
            Long idTicket,
            String codigoTicket,
            String nombreContacto,
            String correoContacto,
            String categoriaSoporte,
            String codigoOrdenRef,
            String asunto,
            String mensaje,
            EstadoTicket estado,
            String respuestaAdmin,
            LocalDateTime fechaCreacion,
            LocalDateTime fechaActualizacion
    ) {}
}
