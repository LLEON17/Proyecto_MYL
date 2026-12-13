// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Entidad JPA mapeada a la tabla "cotizaciones".
 * Representa las propuestas comerciales generadas para clientes, conservando
 * snapshots históricos del cliente/sede, descuentos, totales y líneas de detalle.
 */
@Entity
@Table(name = "cotizaciones")
public class Cotizacion {

    // Llave primaria autoincremental de la cotización
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Número consecutivo único anual (ej. "COT-2026-001")
    @Column(nullable = false, unique = true, length = 30)
    private String numero;

    // Cliente destinatario de la oferta comercial
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    // Sucursal o sede de ejecución contemplada en la cotización (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "sucursal_id")
    private Sucursal sucursal;

    // Usuario interno que elaboró o emitió la propuesta
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    // Fecha de creación o emisión oficial de la cotización
    @Column(name = "fecha_emision", nullable = false)
    private LocalDate fechaEmision;

    // Fecha límite de vigencia de los precios ofertados
    @Column(name = "fecha_vencimiento", nullable = false)
    private LocalDate fechaVencimiento;

    // Días de validez otorgados al cliente
    @Column(name = "validez_dias", nullable = false)
    private Integer validezDias = 15;

    // Modalidad de descuento aplicada ("porcentaje" o "monto")
    @Column(name = "descuento_tipo", nullable = false, length = 20)
    private String descuentoTipo = "porcentaje";

    // Valor ingresado del descuento antes de convertirlo a monto
    @Column(name = "descuento_valor", nullable = false, precision = 14, scale = 2)
    private BigDecimal descuentoValor = BigDecimal.ZERO;

    // Suma de los subtotales de cada ítem cotizado antes de descuentos
    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal subtotal = BigDecimal.ZERO;

    // Valor monetario efectivo descontado de la cotización
    @Column(name = "descuento_monto", nullable = false, precision = 14, scale = 2)
    private BigDecimal descuentoMonto = BigDecimal.ZERO;

    // Valor neto final a pagar tras restar el descuento al subtotal
    @Column(name = "total_neto", nullable = false, precision = 14, scale = 2)
    private BigDecimal totalNeto = BigDecimal.ZERO;

    // Estado del ciclo comercial ("Borrador", "Enviada", "Aprobada", "Rechazada")
    @Column(nullable = false, length = 30)
    private String estado = "Borrador";

    // Condiciones comerciales, garantías y notas adicionales para el cliente
    @Column(columnDefinition = "TEXT")
    private String observaciones;

    // Copia histórica del nombre o razón social del cliente al momento de emitir
    @Column(name = "snapshot_cliente_nombre", nullable = false, length = 180)
    private String snapshotClienteNombre;

    // Copia histórica del NIT o cédula del cliente al momento de emitir
    @Column(name = "snapshot_cliente_nit", nullable = false, length = 40)
    private String snapshotClienteNit;

    // Copia histórica del nombre de la sede asociada al momento de emitir
    @Column(name = "snapshot_sede_nombre", length = 150)
    private String snapshotSedeNombre;

    // Relación 1:N con las líneas de productos/servicios de la cotización
    @OneToMany(mappedBy = "cotizacion", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<CotizacionDetalle> items = new ArrayList<>();

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }

    public Sucursal getSucursal() { return sucursal; }
    public void setSucursal(Sucursal sucursal) { this.sucursal = sucursal; }

    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }

    public LocalDate getFechaEmision() { return fechaEmision; }
    public void setFechaEmision(LocalDate fechaEmision) { this.fechaEmision = fechaEmision; }

    public LocalDate getFechaVencimiento() { return fechaVencimiento; }
    public void setFechaVencimiento(LocalDate fechaVencimiento) { this.fechaVencimiento = fechaVencimiento; }

    public Integer getValidezDias() { return validezDias; }
    public void setValidezDias(Integer validezDias) { this.validezDias = validezDias; }

    public String getDescuentoTipo() { return descuentoTipo; }
    public void setDescuentoTipo(String descuentoTipo) { this.descuentoTipo = descuentoTipo; }

    public BigDecimal getDescuentoValor() { return descuentoValor; }
    public void setDescuentoValor(BigDecimal descuentoValor) { this.descuentoValor = descuentoValor; }

    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }

    public BigDecimal getDescuentoMonto() { return descuentoMonto; }
    public void setDescuentoMonto(BigDecimal descuentoMonto) { this.descuentoMonto = descuentoMonto; }

    public BigDecimal getTotalNeto() { return totalNeto; }
    public void setTotalNeto(BigDecimal totalNeto) { this.totalNeto = totalNeto; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getObservaciones() { return observaciones; }
    public void setObservaciones(String observaciones) { this.observaciones = observaciones; }

    public String getSnapshotClienteNombre() { return snapshotClienteNombre; }
    public void setSnapshotClienteNombre(String snapshotClienteNombre) { this.snapshotClienteNombre = snapshotClienteNombre; }

    public String getSnapshotClienteNit() { return snapshotClienteNit; }
    public void setSnapshotClienteNit(String snapshotClienteNit) { this.snapshotClienteNit = snapshotClienteNit; }

    public String getSnapshotSedeNombre() { return snapshotSedeNombre; }
    public void setSnapshotSedeNombre(String snapshotSedeNombre) { this.snapshotSedeNombre = snapshotSedeNombre; }

    public List<CotizacionDetalle> getItems() { return items; }
    public void setItems(List<CotizacionDetalle> items) { this.items = items; }
}
