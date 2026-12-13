// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repositorio JPA para la tabla "categorias".
 * Permite buscar categorías por nombre ignorando mayúsculas o minúsculas.
 */
public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    // Busca una categoría por su nombre sin distinguir mayúsculas/minúsculas para evitar duplicados
    Optional<Categoria> findByNombreIgnoreCase(String nombre);
}
