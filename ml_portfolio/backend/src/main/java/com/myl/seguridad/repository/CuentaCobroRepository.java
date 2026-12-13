// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.CuentaCobro;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repositorio JPA para la tabla "cuentas_cobro".
 * Facilita el acceso a los documentos de cobro y sus recaudos ordenados por ID descendente.
 */
public interface CuentaCobroRepository extends JpaRepository<CuentaCobro, Long> {

    // Obtiene el historial completo de cuentas de cobro empezando por la última emitida
    List<CuentaCobro> findAllByOrderByIdDesc();
}
