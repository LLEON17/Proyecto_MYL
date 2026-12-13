// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

// JsonIgnore evita ciclos infinitos de serialización bidireccional (Camara -> Imagen -> Camara...)
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

/**
 * Entidad JPA mapeada a la tabla "camara_imagenes".
 * Almacena de forma normalizada (1FN) una o varias imágenes asociadas a cada cámara del catálogo.
 */
@Entity
@Table(name = "camara_imagenes")
public class CamaraImagen {

    // Identificador único autoincremental de la imagen
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Referencia al padre Camara; cargada perezosamente (LAZY) e ignorada al convertir a JSON
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "camara_id", nullable = false)
    private Camara camara;

    // URL web o cadena Base64 de la fotografía guardada como LONGTEXT en MySQL
    @Lob
    @Column(name = "url_imagen", nullable = false, columnDefinition = "LONGTEXT")
    private String urlImagen;

    // Posición de aparición dentro de la galería de la cámara
    @Column(name = "orden_visual", nullable = false)
    private Integer ordenVisual = 1;

    // Indica si esta imagen es la portada principal en la tarjeta pública
    @Column(name = "es_principal", nullable = false)
    private Boolean esPrincipal = false;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Camara getCamara() { return camara; }
    public void setCamara(Camara camara) { this.camara = camara; }

    public String getUrlImagen() { return urlImagen; }
    public void setUrlImagen(String urlImagen) { this.urlImagen = urlImagen; }

    public Integer getOrdenVisual() { return ordenVisual; }
    public void setOrdenVisual(Integer ordenVisual) { this.ordenVisual = ordenVisual; }

    public Boolean getEsPrincipal() { return esPrincipal; }
    public void setEsPrincipal(Boolean esPrincipal) { this.esPrincipal = esPrincipal; }
}
