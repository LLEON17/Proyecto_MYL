// Paquete de repositorios Spring Data JPA (capa de acceso a datos)
package com.myl.seguridad.repository;

import com.myl.seguridad.model.PrecioReferencia;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Repositorio JPA para la tabla "precios_referencia".
 * Obtiene el histórico de precios consultados con proveedores para un ítem específico.
 */
public interface PrecioReferenciaRepository extends JpaRepository<PrecioReferencia, Long> {

    // Retorna los precios registrados de un ítem ordenados del más reciente al más antiguo
    List<PrecioReferencia> findByItemIdOrderByFechaConsultaDesc(Long itemId);
}
