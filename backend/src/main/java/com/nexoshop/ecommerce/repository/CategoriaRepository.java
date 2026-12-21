package com.nexoshop.ecommerce.repository;

import com.nexoshop.ecommerce.entity.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface CategoriaRepository extends JpaRepository<Categoria, Long> {
    List<Categoria> findByActivaTrueOrderByNombreAsc();
    List<Categoria> findAllByOrderByNombreAsc();
    Optional<Categoria> findBySlug(String slug);
    boolean existsByNombreIgnoreCase(String nombre);
    boolean existsBySlugIgnoreCase(String slug);
    boolean existsByNombreIgnoreCaseAndIdCategoriaNot(String nombre, Long idCategoria);
    boolean existsBySlugIgnoreCaseAndIdCategoriaNot(String slug, Long idCategoria);
}
