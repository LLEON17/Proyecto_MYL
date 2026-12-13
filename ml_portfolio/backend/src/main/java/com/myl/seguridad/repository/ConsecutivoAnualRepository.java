// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.ConsecutivoAnual;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repositorio JPA para la tabla "consecutivos_anuales".
 * Permite localizar la secuencia activa según el tipo de documento y el año calendario.
 */
public interface ConsecutivoAnualRepository extends JpaRepository<ConsecutivoAnual, Long> {

    // Busca el registro contador específico para un tipo de documento y un año dado
    Optional<ConsecutivoAnual> findByTipoDocumentoAndAnio(String tipoDocumento, Integer anio);
}
