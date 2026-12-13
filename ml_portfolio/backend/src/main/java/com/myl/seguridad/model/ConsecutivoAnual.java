// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

/**
 * Entidad JPA mapeada a la tabla "consecutivos_anuales".
 * Controla los contadores secuenciales por tipo de documento y año fiscal
 * garantizando numeración única sin repeticiones al cambiar de año (ej. 2026 -> 2027).
 */
@Entity
@Table(name = "consecutivos_anuales", uniqueConstraints = {
    @UniqueConstraint(name = "uk_consecutivo_tipo_anio", columnNames = {"tipo_documento", "anio"})
})
public class ConsecutivoAnual {

    // Identificador autoincremental del registro de secuencia
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Clave lógica del documento ("cotizacion", "orden_servicio", "reporte_tecnico", "cuenta_cobro")
    @Column(name = "tipo_documento", nullable = false, length = 40)
    private String tipoDocumento;

    // Prefijo utilizado al formatear el código final ("COT", "OS", "RT", "CC")
    @Column(nullable = false, length = 10)
    private String prefijo;

    // Año calendario al que pertenece la serie consecutiva
    @Column(nullable = false)
    private Integer anio;

    // Último número entero asignado en la serie; inicia en 0 cada año nuevo
    @Column(name = "ultimo_numero", nullable = false)
    private Integer ultimoNumero = 0;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTipoDocumento() { return tipoDocumento; }
    public void setTipoDocumento(String tipoDocumento) { this.tipoDocumento = tipoDocumento; }

    public String getPrefijo() { return prefijo; }
    public void setPrefijo(String prefijo) { this.prefijo = prefijo; }

    public Integer getAnio() { return anio; }
    public void setAnio(Integer anio) { this.anio = anio; }

    public Integer getUltimoNumero() { return ultimoNumero; }
    public void setUltimoNumero(Integer ultimoNumero) { this.ultimoNumero = ultimoNumero; }
}
