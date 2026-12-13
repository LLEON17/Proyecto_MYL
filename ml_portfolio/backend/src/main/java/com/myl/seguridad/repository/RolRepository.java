// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.Rol;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repositorio JPA para la tabla "roles".
 * Permite buscar perfiles de autorización del sistema por su código único.
 */
public interface RolRepository extends JpaRepository<Rol, Long> {

    // Localiza un rol por su código ("ADMIN", "TECNICO") ignorando mayúsculas/minúsculas
    Optional<Rol> findByCodigoIgnoreCase(String codigo);
}
