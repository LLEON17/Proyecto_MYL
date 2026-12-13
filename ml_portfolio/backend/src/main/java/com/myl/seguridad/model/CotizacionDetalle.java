// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.math.BigDecimal;

/**
 * Entidad JPA mapeada a la tabla "cotizacion_detalles".
 * Representa cada línea individual (producto, mano de obra o material)
 * incluida dentro de una cotización comercial.
 */
@Entity
@Table(name = "cotizacion_detalles")
public class CotizacionDetalle {

    // Llave primaria autoincremental del detalle
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relación N:1 hacia la cotización padre; @JsonIgnore corta recursión infinita al serializar
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cotizacion_id", nullable = false)
    private Cotizacion cotizacion;

    // Ítem de catálogo vinculado originalmente (opcional para conservar históricos personalizados)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "item_id")
    private Item item;

    // Código de referencia mostrado en el documento de cotización
    @Column(nullable = false, length = 50)
    private String codigo;

    // Descripción comercial o técnica de la línea cotizada
    @Column(nullable = false, length = 255)
    private String descripcion;

    // Cantidad de unidades o servicios incluidos en la línea
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal cantidad = BigDecimal.ONE;

    // Precio unitario aplicado en esta cotización
    @Column(name = "valor_unitario", nullable = false, precision = 14, scale = 2)
    private BigDecimal valorUnitario = BigDecimal.ZERO;

    // Resultado de cantidad por valorUnitario para la línea
    @Column(name = "total_linea", nullable = false, precision = 14, scale = 2)
    private BigDecimal totalLinea = BigDecimal.ZERO;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Cotizacion getCotizacion() { return cotizacion; }
    public void setCotizacion(Cotizacion cotizacion) { this.cotizacion = cotizacion; }

    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }

    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public BigDecimal getCantidad() { return cantidad; }
    public void setCantidad(BigDecimal cantidad) { this.cantidad = cantidad; }

    public BigDecimal getValorUnitario() { return valorUnitario; }
    public void setValorUnitario(BigDecimal valorUnitario) { this.valorUnitario = valorUnitario; }

    public BigDecimal getTotalLinea() { return totalLinea; }
    public void setTotalLinea(BigDecimal totalLinea) { this.totalLinea = totalLinea; }
}
