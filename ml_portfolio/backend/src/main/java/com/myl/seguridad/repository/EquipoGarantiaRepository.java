// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.EquipoGarantia;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA para la tabla "equipos_garantias".
 * Administra la consulta y registro de equipos con seriales y vigencia de garantía.
 */
public interface EquipoGarantiaRepository extends JpaRepository<EquipoGarantia, Long> {
    // Utiliza los métodos CRUD estándar heredados de JpaRepository
}
