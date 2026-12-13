// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.Sucursal;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA para la tabla "sucursales".
 * Administra las sedes físicas pertenecientes a los clientes corporativos y comerciales.
 */
public interface SucursalRepository extends JpaRepository<Sucursal, Long> {
    // Utiliza los métodos CRUD estándar heredados de JpaRepository
}
