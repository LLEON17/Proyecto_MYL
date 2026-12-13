// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.OrdenServicio;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repositorio JPA para la tabla "ordenes_servicio".
 * Permite consultar el listado general de órdenes o filtrar únicamente las del técnico autenticado.
 */
public interface OrdenServicioRepository extends JpaRepository<OrdenServicio, Long> {

    // Lista todas las órdenes de servicio desde la más reciente
    List<OrdenServicio> findAllByOrderByIdDesc();

    // Consulta en base de datos solo las órdenes asignadas a un técnico específico
    List<OrdenServicio> findByTecnicoIdOrderByIdDesc(Long tecnicoId);
}
