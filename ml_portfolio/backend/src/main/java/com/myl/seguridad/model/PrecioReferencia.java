// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Entidad JPA mapeada a la tabla "precios_referencia".
 * Guarda el histórico de precios consultados por proveedor para cada ítem del catálogo,
 * permitiendo evaluar la vigencia del costo antes de emitir nuevas cotizaciones.
 */
@Entity
@Table(name = "precios_referencia")
public class PrecioReferencia {

    // Llave primaria autoincremental del precio de referencia
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Ítem de catálogo al que pertenece el costo (@JsonIgnore evita recursión en JSON)
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    // Proveedor que cotizó u ofertó el precio registrado
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "proveedor_id", nullable = false)
    private Proveedor proveedor;

    // Costo o precio de referencia reportado por el proveedor
    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal valor;

    // Fecha de consulta o actualización del precio de mercado
    @Column(name = "fecha_consulta", nullable = false)
    private LocalDate fechaConsulta = LocalDate.now();

    // Enlace web hacia la ficha o tienda donde se validó el valor
    @Column(name = "url_referencia", length = 255)
    private String urlReferencia;

    // Indica si el precio continúa vigente frente a la política de actualización
    @Column(name = "es_vigente", nullable = false)
    private Boolean esVigente = true;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }

    public Proveedor getProveedor() { return proveedor; }
    public void setProveedor(Proveedor proveedor) { this.proveedor = proveedor; }

    public BigDecimal getValor() { return valor; }
    public void setValor(BigDecimal valor) { this.valor = valor; }

    public LocalDate getFechaConsulta() { return fechaConsulta; }
    public void setFechaConsulta(LocalDate fechaConsulta) { this.fechaConsulta = fechaConsulta; }

    public String getUrlReferencia() { return urlReferencia; }
    public void setUrlReferencia(String urlReferencia) { this.urlReferencia = urlReferencia; }

    public Boolean getEsVigente() { return esVigente; }
    public void setEsVigente(Boolean esVigente) { this.esVigente = esVigente; }
}
