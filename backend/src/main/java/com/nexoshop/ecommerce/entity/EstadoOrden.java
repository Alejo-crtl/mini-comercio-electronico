package com.nexoshop.ecommerce.entity;

public enum EstadoOrden {
    PENDIENTE,
    CONFIRMADA,
    ENVIADA,
    ENTREGADA,
    CANCELADA;

    public boolean puedeTransicionarA(EstadoOrden destino) {
        return switch (this) {
            case PENDIENTE -> destino == CONFIRMADA || destino == CANCELADA;
            case CONFIRMADA -> destino == ENVIADA || destino == CANCELADA;
            case ENVIADA -> destino == ENTREGADA;
            case ENTREGADA, CANCELADA -> false;
        };
    }
}
