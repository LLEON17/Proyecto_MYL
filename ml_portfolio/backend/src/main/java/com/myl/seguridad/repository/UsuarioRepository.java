// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/**
 * Repositorio JPA para la tabla "usuarios".
 * Provee búsquedas por correo electrónico para autenticación y por código de rol para asignaciones.
 */
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    // Busca un usuario por su correo corporativo ignorando mayúsculas/minúsculas
    Optional<Usuario> findByCorreoIgnoreCase(String correo);

    // Lista todos los usuarios asociados a un código de rol específico (ej. "TECNICO")
    List<Usuario> findByRolCodigoIgnoreCase(String codigo);
}
