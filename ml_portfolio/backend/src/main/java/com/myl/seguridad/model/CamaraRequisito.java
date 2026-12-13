// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

// Evita recursión infinita al serializar CamaraRequisito dentro de Camara
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

/**
 * Entidad JPA mapeada a la tabla "camara_requisitos".
 * Guarda de forma atómica (1FN) cada requisito eléctrico, de red o memoria exigido por una cámara.
 */
@Entity
@Table(name = "camara_requisitos")
public class CamaraRequisito {

    // Llave primaria autoincremental en MySQL
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Referencia muchos-a-uno hacia la cámara propietaria
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camara_id", nullable = false)
    private Camara camara;

    // Texto descriptivo del requisito técnico (máximo 255 caracteres)
    @Column(name = "descripcion_requisito", nullable = false, length = 255)
    private String descripcionRequisito;

    // Señala si el accesorio requerido viene incluido en la caja o se cotiza adicionalmente
    @Column(name = "incluido_en_caja", nullable = false)
    private Boolean incluidoEnCaja = false;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Camara getCamara() { return camara; }
    public void setCamara(Camara camara) { this.camara = camara; }

    public String getDescripcionRequisito() { return descripcionRequisito; }
    public void setDescripcionRequisito(String descripcionRequisito) { this.descripcionRequisito = descripcionRequisito; }

    public Boolean getIncluidoEnCaja() { return incluidoEnCaja; }
    public void setIncluidoEnCaja(Boolean incluidoEnCaja) { this.incluidoEnCaja = incluidoEnCaja; }
}
