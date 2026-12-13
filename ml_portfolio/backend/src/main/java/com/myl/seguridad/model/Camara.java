// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

// Anotaciones JPA para relaciones uno-a-uno, uno-a-muchos y mapeo de columnas
import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Entidad JPA mapeada a la tabla "camaras".
 * Representa las fichas comerciales publicadas en el catálogo público (index.html#catalogo).
 * Se enlaza 1:1 con un registro en "items" y descompone imágenes y requisitos en tablas hijas (1FN).
 */
@Entity
@Table(name = "camaras")
public class Camara {

    // Llave primaria autoincremental en MySQL
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relación 1:1 obligatoria y única con el ítem maestro del catálogo interno
    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "item_id", nullable = false, unique = true)
    private Item item;

    // Nombre comercial y referencia del modelo de cámara
    @Column(nullable = false, length = 160)
    private String modelo;

    // Ubicación recomendada ("interior" o "exterior") usada en filtros del catálogo público
    @Column(nullable = false, length = 30)
    private String ubicacion;

    // Tecnología de transmisión ("IP", "análoga", "WiFi", etc.)
    @Column(nullable = false, length = 30)
    private String tecnologia;

    // Calidad de video soportada (ej. "4K UHD", "2K Quad HD", "Full HD 1080p")
    @Column(nullable = false, length = 100)
    private String resolucion;

    // Especificación de conectividad inalámbrica o cableada PoE
    @Column(name = "conectividad_wifi", length = 120)
    private String conectividadWifi;

    // Alcance y tipo de visión nocturna (infrarroja o a color)
    @Column(name = "vision_nocturna", length = 140)
    private String visionNocturna;

    // Entornos sugeridos donde mejor funciona la cámara
    @Column(name = "espacio_recomendado", columnDefinition = "TEXT")
    private String espacioRecomendado;

    // Descripción comercial orientada al cliente final
    @Column(name = "descripcion_comercial", columnDefinition = "TEXT")
    private String descripcionComercial;

    // Controla si la cámara se muestra en index.html (true) u oculta temporalmente (false)
    @Column(name = "activa_en_catalogo", nullable = false)
    private Boolean activaEnCatalogo = true;

    // Galería 1:N en tabla camara_imagenes; orphanRemoval borra imágenes retiradas al editar
    @OneToMany(mappedBy = "camara", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CamaraImagen> imagenes = new ArrayList<>();

    // Requisitos 1:N en tabla camara_requisitos (cumple Primera Forma Normal - atributos atómicos)
    @OneToMany(mappedBy = "camara", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CamaraRequisito> requisitos = new ArrayList<>();

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }

    public String getModelo() { return modelo; }
    public void setModelo(String modelo) { this.modelo = modelo; }

    public String getUbicacion() { return ubicacion; }
    public void setUbicacion(String ubicacion) { this.ubicacion = ubicacion; }

    public String getTecnologia() { return tecnologia; }
    public void setTecnologia(String tecnologia) { this.tecnologia = tecnologia; }

    public String getResolucion() { return resolucion; }
    public void setResolucion(String resolucion) { this.resolucion = resolucion; }

    public String getConectividadWifi() { return conectividadWifi; }
    public void setConectividadWifi(String conectividadWifi) { this.conectividadWifi = conectividadWifi; }

    public String getVisionNocturna() { return visionNocturna; }
    public void setVisionNocturna(String visionNocturna) { this.visionNocturna = visionNocturna; }

    public String getEspacioRecomendado() { return espacioRecomendado; }
    public void setEspacioRecomendado(String espacioRecomendado) { this.espacioRecomendado = espacioRecomendado; }

    public String getDescripcionComercial() { return descripcionComercial; }
    public void setDescripcionComercial(String descripcionComercial) { this.descripcionComercial = descripcionComercial; }

    public Boolean getActivaEnCatalogo() { return activaEnCatalogo; }
    public void setActivaEnCatalogo(Boolean activaEnCatalogo) { this.activaEnCatalogo = activaEnCatalogo; }

    public List<CamaraImagen> getImagenes() { return imagenes; }
    public void setImagenes(List<CamaraImagen> imagenes) { this.imagenes = imagenes; }

    public List<CamaraRequisito> getRequisitos() { return requisitos; }
    public void setRequisitos(List<CamaraRequisito> requisitos) { this.requisitos = requisitos; }
}
