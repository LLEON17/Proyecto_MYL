// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.ConfiguracionEmpresa;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA para la tabla "configuracion_empresa".
 * Heredado de JpaRepository para leer y actualizar la ficha institucional de M&L.
 */
public interface ConfiguracionEmpresaRepository extends JpaRepository<ConfiguracionEmpresa, Long> {
    // Utiliza los métodos estándar de JpaRepository (findAll, findById, save, etc.)
}
