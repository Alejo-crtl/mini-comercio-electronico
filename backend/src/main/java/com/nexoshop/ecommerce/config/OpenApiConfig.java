package com.nexoshop.ecommerce.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI nexoshopOpenAPI() {
        final String schemeName = "bearerAuth";
        return new OpenAPI()
                .info(new Info()
                        .title("NexoShop Pro — Mini Comercio Electrónico API REST")
                        .version("1.0.0 — Sprint 2")
                        .description("API REST en Spring Boot + PostgreSQL para los 4 módulos core: Productos, Clientes, Carrito y Órdenes. Autenticación stateless mediante JWT (Bearer Token) y RBAC (CLIENTE / ADMIN).")
                        .contact(new Contact().name("NexoShop Team").url("https://github.com/Alejo-crtl/mini-comercio-electronico")))
                .addSecurityItem(new SecurityRequirement().addList(schemeName))
                .components(new Components().addSecuritySchemes(schemeName,
                        new SecurityScheme()
                                .name(schemeName)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")));
    }
}
