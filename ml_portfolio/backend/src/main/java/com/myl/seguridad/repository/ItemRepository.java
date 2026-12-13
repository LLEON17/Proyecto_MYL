// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.Item;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repositorio JPA para la tabla "items".
 * Provee acceso al catálogo maestro de productos y servicios cotizables.
 */
public interface ItemRepository extends JpaRepository<Item, Long> {

    // Busca un ítem por su código interno ignorando diferencias entre mayúsculas y minúsculas
    Optional<Item> findByCodigoIgnoreCase(String codigo);
}
