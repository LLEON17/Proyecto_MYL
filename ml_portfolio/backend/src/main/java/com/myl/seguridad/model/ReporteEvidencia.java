// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

/**
 * Entidad JPA mapeada a la tabla "reporte_evidencias".
 * Almacena fotografías de antes/después o enlaces de evidencia técnica asociados
 * a un reporte técnico de servicio ejecutado por un ingeniero o técnico.
 */
@Entity
@Table(name = "reporte_evidencias")
public class ReporteEvidencia {

    // Llave primaria autoincremental de la evidencia
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Reporte técnico propietario de la evidencia (@JsonIgnore evita recursión en JSON)
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reporte_id", nullable = false)
    private ReporteTecnico reporte;

    // Clasificación del archivo ("Antes", "Después", "Foto", "Video", "Documento")
    @Column(name = "tipo_evidencia", nullable = false, length = 20)
    private String tipoEvidencia;

    // Descripción breve de lo capturado en la fotografía o evidencia
    @Column(length = 200)
    private String descripcion;

    // Enlace externo o Data URL Base64 de la evidencia gráfica
    @Column(name = "url_recurso", nullable = false, columnDefinition = "TEXT")
    private String urlRecurso;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public ReporteTecnico getReporte() { return reporte; }
    public void setReporte(ReporteTecnico reporte) { this.reporte = reporte; }

    public String getTipoEvidencia() { return tipoEvidencia; }
    public void setTipoEvidencia(String tipoEvidencia) { this.tipoEvidencia = tipoEvidencia; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public String getUrlRecurso() { return urlRecurso; }
    public void setUrlRecurso(String urlRecurso) { this.urlRecurso = urlRecurso; }
}
