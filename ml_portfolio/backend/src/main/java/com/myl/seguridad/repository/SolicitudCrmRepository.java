// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.SolicitudCrm;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repositorio JPA para la tabla "solicitudes_crm".
 * Administra los prospectos comerciales capturados desde el portal público de M&L.
 */
public interface SolicitudCrmRepository extends JpaRepository<SolicitudCrm, Long> {

    // Lista todas las solicitudes CRM empezando por la más reciente
    List<SolicitudCrm> findAllByOrderByIdDesc();
}
