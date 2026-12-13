// Paquete de repositorios de acceso a datos con Spring Data JPA
package com.myl.seguridad.repository;

// Entidad VisitaCalendario mapeada a la tabla visitas_calendario
import com.myl.seguridad.model.VisitaCalendario;
// Interfaz base CRUD y de consultas derivadas de Spring Data JPA
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repositorio JPA para consultar y programar las visitas técnicas en el calendario.
 */
public interface VisitaCalendarioRepository extends JpaRepository<VisitaCalendario, Long> {

    /**
     * Lista todas las visitas ordenadas cronológicamente por fecha y hora de inicio ascendente.
     *
     * @return Lista ordenada de visitas programadas para pintar el calendario semanal.
     */
    List<VisitaCalendario> findAllByOrderByFechaAscHoraInicioAsc();

    /**
     * Consulta directamente en MySQL las visitas asociadas a una orden de servicio específica.
     * Reemplaza filtrados en memoria sobre toda la tabla al sincronizar cambios de estado.
     *
     * @param ordenServicioId Identificador de la orden de servicio vinculada.
     * @return Lista de visitas en calendario ligadas a esa orden.
     */
    List<VisitaCalendario> findByOrdenServicioId(Long ordenServicioId);
}
