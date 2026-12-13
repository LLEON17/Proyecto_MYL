// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/**
 * Entidad JPA mapeada a la tabla "items".
 * Centraliza el catálogo maestro cotizable (equipos, materiales, mano de obra y servicios)
 * con precios base, margen de utilidad y precios históricos de referencia por proveedor.
 */
@Entity
@Table(name = "items")
public class Item {

    // Identificador único autoincremental del ítem
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Código único de catálogo interno (ej. "CAM-001", "SRV-002")
    @Column(nullable = false, unique = true, length = 50)
    private String codigo;

    // Categoría comercial a la que pertenece el ítem (CCTV, Redes, Software, etc.)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "categoria_id", nullable = false)
    private Categoria categoria;

    // Nombre comercial del producto o servicio cotizable
    @Column(nullable = false, length = 180)
    private String nombre;

    // Especificación técnica ampliada para incluir en cotizaciones
    @Column(columnDefinition = "TEXT")
    private String descripcion;

    // Unidad de cobro ("UND", "METRO", "SERVICIO", "GLOBAL")
    @Column(name = "unidad_medida", nullable = false, length = 30)
    private String unidadMedida;

    // Costo o precio base de referencia antes de aplicar margen o descuentos
    @Column(name = "precio_base", nullable = false, precision = 14, scale = 2)
    private BigDecimal precioBase = BigDecimal.ZERO;

    // Porcentaje de utilidad sugerido para el cálculo comercial (por defecto 20.00%)
    @Column(name = "margen_ganancia", nullable = false, precision = 5, scale = 2)
    private BigDecimal margenGanancia = new BigDecimal("20.00");

    // Indica si el ítem corresponde a una cámara de videovigilancia
    @Column(name = "es_camara", nullable = false)
    private Boolean esCamara = false;

    // URL o Data URL (LONGTEXT en MySQL) con fotografía del ítem
    @Lob
    @Column(name = "imagen_url", columnDefinition = "LONGTEXT")
    private String imagenUrl;

    // Bandera de vigencia lógica dentro del catálogo administrativo
    @Column(nullable = false)
    private Boolean activo = true;

    // Histórico 1:N de cotizaciones de proveedores registradas para comparar costos
    @OneToMany(mappedBy = "item", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PrecioReferencia> preciosReferencia = new ArrayList<>();

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }

    public Categoria getCategoria() { return categoria; }
    public void setCategoria(Categoria categoria) { this.categoria = categoria; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public String getUnidadMedida() { return unidadMedida; }
    public void setUnidadMedida(String unidadMedida) { this.unidadMedida = unidadMedida; }

    public BigDecimal getPrecioBase() { return precioBase; }
    public void setPrecioBase(BigDecimal precioBase) { this.precioBase = precioBase; }

    public BigDecimal getMargenGanancia() { return margenGanancia; }
    public void setMargenGanancia(BigDecimal margenGanancia) { this.margenGanancia = margenGanancia; }

    public Boolean getEsCamara() { return esCamara; }
    public void setEsCamara(Boolean esCamara) { this.esCamara = esCamara; }

    public String getImagenUrl() { return imagenUrl; }
    public void setImagenUrl(String imagenUrl) { this.imagenUrl = imagenUrl; }

    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }

    public List<PrecioReferencia> getPreciosReferencia() { return preciosReferencia; }
    public void setPreciosReferencia(List<PrecioReferencia> preciosReferencia) { this.preciosReferencia = preciosReferencia; }
}
