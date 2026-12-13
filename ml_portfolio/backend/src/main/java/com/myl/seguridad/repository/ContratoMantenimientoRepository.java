// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.ContratoMantenimiento;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA para la tabla "contratos_mantenimiento".
 * Administra la persistencia de pólizas y planes periódicos de mantenimiento preventivo.
 */
public interface ContratoMantenimientoRepository extends JpaRepository<ContratoMantenimiento, Long> {
    // Utiliza las operaciones CRUD provistas automáticamente por Spring Data JPA
}
