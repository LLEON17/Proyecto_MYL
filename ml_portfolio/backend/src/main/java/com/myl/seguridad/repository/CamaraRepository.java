// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.Camara;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repositorio JPA para la tabla "camaras".
 * Administra el catálogo de cámaras y filtra las habilitadas para el portal público.
 */
public interface CamaraRepository extends JpaRepository<Camara, Long> {

    // Consulta únicamente las cámaras con estado activo = true para la web pública
    List<Camara> findByActivaEnCatalogoTrue();
}
