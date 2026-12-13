// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.AuditoriaLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repositorio JPA para la tabla "auditoria_log".
 * Provee operaciones CRUD automáticas y consulta ordenada de trazabilidad.
 */
public interface AuditoriaLogRepository extends JpaRepository<AuditoriaLog, Long> {

    // Lista todos los eventos de auditoría del más reciente al más antiguo
    List<AuditoriaLog> findAllByOrderByIdDesc();
}
