// Paquete de repositorios de acceso a datos con Spring Data JPA
package com.myl.seguridad.repository;

// Entidad MedioPago mapeada a la tabla medios_pago en MySQL
import com.myl.seguridad.model.MedioPago;
// Interfaz base de Spring Data JPA con operaciones CRUD estándar
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repositorio JPA para gestionar los medios de pago aceptados (Nequi, Bancolombia, Efectivo, etc.).
 */
public interface MedioPagoRepository extends JpaRepository<MedioPago, Long> {

    /**
     * Busca un medio de pago por nombre sin distinguir mayúsculas o minúsculas.
     * Evita cargar toda la tabla en memoria al registrar abonos desde ComercialController.
     *
     * @param nombre Nombre del medio de pago (ejemplo: "Nequi").
     * @return Optional con el medio de pago encontrado, si existe.
     */
    Optional<MedioPago> findByNombreIgnoreCase(String nombre);
}
