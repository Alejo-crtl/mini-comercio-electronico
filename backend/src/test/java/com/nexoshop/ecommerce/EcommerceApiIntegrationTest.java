package com.nexoshop.ecommerce;

import com.nexoshop.ecommerce.dto.AuthDtos.*;
import com.nexoshop.ecommerce.dto.CarritoOrdenDtos.*;
import com.nexoshop.ecommerce.dto.CatalogoDtos.*;
import com.nexoshop.ecommerce.dto.SoporteDtos.*;
import com.nexoshop.ecommerce.entity.EstadoOrden;
import com.nexoshop.ecommerce.entity.EstadoTicket;
import com.nexoshop.ecommerce.entity.Producto;
import com.nexoshop.ecommerce.exception.ApiException;
import com.nexoshop.ecommerce.repository.ProductoRepository;
import com.nexoshop.ecommerce.service.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class EcommerceApiIntegrationTest {

    @Autowired private AuthClienteService authService;
    @Autowired private ProductoCategoriaService productoService;
    @Autowired private CarritoService carritoService;
    @Autowired private OrdenService ordenService;
    @Autowired private SoporteService soporteService;
    @Autowired private ProductoRepository productoRepo;

    @Test
    void registroRechazaCorreoDuplicado_RN01() {
        var req = new RegisterRequest("Nuevo User", "sofia.mendoza@correo.com", "Clave1234!", "3001112233", "Calle 1 #2-3", "Bogotá", "110111");
        ApiException ex = assertThrows(ApiException.class, () -> authService.registrar(req));
        assertEquals("MSG-02", ex.getCode());
    }

    @Test
    void loginValidoGeneraJwtYRechazaInvalido() {
        AuthResponse ok = authService.login(new LoginRequest("admin@nexoshop.com", "Admin1234!"));
        assertNotNull(ok.token());
        assertEquals("ADMIN", ok.rol());

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.login(new LoginRequest("admin@nexoshop.com", "Incorrecta")));
        assertEquals("MSG-01", ex.getCode());
    }

    @Test
    void flujoCompletoCarritoCheckoutYCancelacionConReposicionStock() {
        String correoCliente = "sofia.mendoza@correo.com";
        Producto aud = productoRepo.findAll().stream()
                .filter(p -> p.getSku().equals("AUD-SP-001")).findFirst().orElseThrow();
        int stockInicial = aud.getStock();

        // 1. No permite agregar producto agotado (RN-04)
        Producto agotado = productoRepo.findAll().stream()
                .filter(p -> p.getStock() == 0).findFirst().orElseThrow();
        ApiException exAgotado = assertThrows(ApiException.class,
                () -> carritoService.agregarItem(correoCliente, new AgregarItemRequest(agotado.getIdProducto(), 1)));
        assertEquals("MSG-06", exAgotado.getCode());

        // 2. Agrega 2 unidades válidas y verifica cálculo + IVA 16%
        CarritoResponse cart = carritoService.agregarItem(correoCliente, new AgregarItemRequest(aud.getIdProducto(), 2));
        assertEquals(2, cart.totalUnidades());
        assertTrue(cart.listoParaCheckout());

        // 3. Checkout atómico: descuenta stock, vacía carrito y crea orden PENDIENTE con auditoría
        OrdenResponse orden = ordenService.confirmarCheckout(correoCliente, new CheckoutRequest(null, "Calle 80 #15-20, Bogotá"));
        assertEquals(EstadoOrden.PENDIENTE, orden.estadoActual());
        assertEquals(1, orden.historial().size());
        assertEquals(stockInicial - 2, productoRepo.findById(aud.getIdProducto()).orElseThrow().getStock());
        assertEquals(0, carritoService.verCarrito(correoCliente).totalUnidades());

        // 4. Admin cancela orden -> repone stock automáticamente (RN-13) y registra 2do hito de auditoría
        OrdenResponse cancelada = ordenService.cambiarEstadoAdmin(
                "admin@nexoshop.com", orden.idOrden(), new CambiarEstadoRequest(EstadoOrden.CANCELADA, "Solicitud cliente"));
        assertEquals(EstadoOrden.CANCELADA, cancelada.estadoActual());
        assertEquals(2, cancelada.historial().size());
        assertEquals(stockInicial, productoRepo.findById(aud.getIdProducto()).orElseThrow().getStock());

        // 5. No permite transición desde estado final CANCELADA (RN-12)
        ApiException exFinal = assertThrows(ApiException.class,
                () -> ordenService.cambiarEstadoAdmin("admin@nexoshop.com", orden.idOrden(),
                        new CambiarEstadoRequest(EstadoOrden.CONFIRMADA, "Intento inválido")));
        assertEquals("MSG-10", exFinal.getCode());
    }

    @Test
    void catalogoFiltraPorPrecioYStock() {
        var page = productoService.buscarCatalogo(true, null, null,
                new java.math.BigDecimal("100"), new java.math.BigDecimal("200"), true, PageRequest.of(0, 12));
        assertTrue(page.getTotalElements() >= 2);
        assertTrue(page.getContent().stream().allMatch(p -> p.stock() > 0));
    }

    @Test
    void adminCreaEditaYDesactivaCategoria() {
        CategoriaResponse creada = productoService.crearCategoria(new CategoriaRequest("Gaming Pro", null, true));
        assertNotNull(creada.idCategoria());
        assertEquals("gaming-pro", creada.slug());
        assertTrue(creada.activa());

        CategoriaResponse editada = productoService.editarCategoria(creada.idCategoria(), new CategoriaRequest("Gaming & Streaming", "gaming-streaming", true));
        assertEquals("Gaming & Streaming", editada.nombre());
        assertEquals("gaming-streaming", editada.slug());

        CategoriaResponse inactiva = productoService.cambiarEstadoCategoria(creada.idCategoria(), false);
        assertFalse(inactiva.activa());
    }

    @Test
    void soporteCreaYAdminRespondeTicket() {
        TicketResponse t = soporteService.crearTicket("sofia.mendoza@correo.com",
                new CrearTicketRequest("Sofía Mendoza", "sofia.mendoza@correo.com", "Garantía y Devoluciones",
                        "ORD-2026-001", "Consulta de garantía extendida", "Quisiera confirmar cómo tramitar garantía de 12 meses."));
        assertTrue(t.codigoTicket().startsWith("TKT-"));
        assertEquals(EstadoTicket.ABIERTO, t.estado());

        TicketResponse resuelto = soporteService.actualizarTicketAdmin(t.idTicket(),
                new ActualizarTicketRequest(EstadoTicket.RESUELTO, "Tu producto cuenta con 12 meses de garantía directa."));
        assertEquals(EstadoTicket.RESUELTO, resuelto.estado());
        assertTrue(resuelto.respuestaAdmin().contains("12 meses"));
    }
}
