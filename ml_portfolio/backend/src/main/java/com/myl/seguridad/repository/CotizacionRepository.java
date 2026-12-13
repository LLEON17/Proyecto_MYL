// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.Cotizacion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repositorio JPA para la tabla "cotizaciones".
 * Expone consultas ordenadas para listar las propuestas comerciales de la empresa.
 */
public interface CotizacionRepository extends JpaRepository<Cotizacion, Long> {

    // Retorna todas las cotizaciones ordenadas de la más reciente a la más antigua
    List<Cotizacion> findAllByOrderByIdDesc();
}
