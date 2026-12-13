// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.Proveedor;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA para la tabla "proveedores".
 * Gestiona la persistencia y consulta del directorio de distribuidores y mayoristas.
 */
public interface ProveedorRepository extends JpaRepository<Proveedor, Long> {
    // Utiliza las operaciones CRUD provistas automáticamente por Spring Data JPA
}
