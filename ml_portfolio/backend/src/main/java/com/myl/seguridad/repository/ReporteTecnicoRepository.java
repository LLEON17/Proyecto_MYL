// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.ReporteTecnico;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repositorio JPA para la tabla "reportes_tecnicos".
 * Permite listar las actas técnicas globales o filtradas por el técnico que las ejecutó.
 */
public interface ReporteTecnicoRepository extends JpaRepository<ReporteTecnico, Long> {

    // Lista todos los reportes técnicos ordenados del más reciente al más antiguo
    List<ReporteTecnico> findAllByOrderByIdDesc();

    // Filtra directamente en MySQL los reportes generados por un técnico específico
    List<ReporteTecnico> findByTecnicoIdOrderByIdDesc(Long tecnicoId);
}
