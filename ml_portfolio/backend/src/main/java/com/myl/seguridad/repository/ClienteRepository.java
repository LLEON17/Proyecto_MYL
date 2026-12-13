// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repositorio JPA para la tabla "clientes".
 * Gestiona las consultas de clientes y la validación de unicidad por NIT o cédula.
 */
public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    // Busca un cliente por su documento fiscal exacto (NIT o C.C.)
    Optional<Cliente> findByNitCedula(String nitCedula);
}
