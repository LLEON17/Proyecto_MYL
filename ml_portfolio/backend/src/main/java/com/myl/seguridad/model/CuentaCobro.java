// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Entidad JPA mapeada a la tabla "cuentas_cobro".
 * Registra los documentos de cobro emitidos a clientes, su trazabilidad con
 * cotizaciones u órdenes de servicio, el saldo pendiente y los abonos recibidos.
 */
@Entity
@Table(name = "cuentas_cobro")
public class CuentaCobro {

    // Llave primaria autoincremental de la cuenta de cobro
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Consecutivo único anual asignado (ej. "CC-2026-001")
    @Column(nullable = false, unique = true, length = 30)
    private String numero;

    // Cotización que originó el cobro (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cotizacion_id")
    private Cotizacion cotizacion;

    // Orden de servicio asociada a la facturación (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "orden_servicio_id")
    private OrdenServicio ordenServicio;

    // Cliente obligado al pago del documento
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    // Sede o sucursal asociada al servicio cobrado (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "sucursal_id")
    private Sucursal sucursal;

    // Fecha de emisión del documento de cobro
    @Column(name = "fecha_emision", nullable = false)
    private LocalDate fechaEmision;

    // Fecha límite acordada para el pago total
    @Column(name = "fecha_vencimiento")
    private LocalDate fechaVencimiento;

    // Descripción general del servicio o proyecto cobrado
    @Column(name = "concepto_general", nullable = false, columnDefinition = "TEXT")
    private String conceptoGeneral;

    // Monto total original de la cuenta de cobro
    @Column(name = "valor_total", nullable = false, precision = 14, scale = 2)
    private BigDecimal valorTotal;

    // Saldo restante por recaudar después de descontar los abonos
    @Column(name = "saldo_pendiente", nullable = false, precision = 14, scale = 2)
    private BigDecimal saldoPendiente;

    // Estado financiero ("Pendiente", "Abono Parcial", "Pagada", "Anulada")
    @Column(nullable = false, length = 30)
    private String estado = "Pendiente";

    // Justificación registrada si el documento es anulado
    @Column(name = "motivo_anulacion", length = 255)
    private String motivoAnulacion;

    // Snapshot histórico del nombre/razón social del cliente en el momento del cobro
    @Column(name = "snapshot_cliente_nombre", nullable = false, length = 180)
    private String snapshotClienteNombre;

    // Snapshot histórico del documento fiscal del cliente
    @Column(name = "snapshot_cliente_nit", nullable = false, length = 40)
    private String snapshotClienteNit;

    // Snapshot histórico del nombre de la sede asociada
    @Column(name = "snapshot_sede_nombre", length = 150)
    private String snapshotSedeNombre;

    // Colección 1:N de pagos y abonos aplicados a esta cuenta de cobro
    @OneToMany(mappedBy = "cuentaCobro", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PagoAbono> pagos = new ArrayList<>();

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    public Cotizacion getCotizacion() { return cotizacion; }
    public void setCotizacion(Cotizacion cotizacion) { this.cotizacion = cotizacion; }

    public OrdenServicio getOrdenServicio() { return ordenServicio; }
    public void setOrdenServicio(OrdenServicio ordenServicio) { this.ordenServicio = ordenServicio; }

    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }

    public Sucursal getSucursal() { return sucursal; }
    public void setSucursal(Sucursal sucursal) { this.sucursal = sucursal; }

    public LocalDate getFechaEmision() { return fechaEmision; }
    public void setFechaEmision(LocalDate fechaEmision) { this.fechaEmision = fechaEmision; }

    public LocalDate getFechaVencimiento() { return fechaVencimiento; }
    public void setFechaVencimiento(LocalDate fechaVencimiento) { this.fechaVencimiento = fechaVencimiento; }

    public String getConceptoGeneral() { return conceptoGeneral; }
    public void setConceptoGeneral(String conceptoGeneral) { this.conceptoGeneral = conceptoGeneral; }

    public BigDecimal getValorTotal() { return valorTotal; }
    public void setValorTotal(BigDecimal valorTotal) { this.valorTotal = valorTotal; }

    public BigDecimal getSaldoPendiente() { return saldoPendiente; }
    public void setSaldoPendiente(BigDecimal saldoPendiente) { this.saldoPendiente = saldoPendiente; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getMotivoAnulacion() { return motivoAnulacion; }
    public void setMotivoAnulacion(String motivoAnulacion) { this.motivoAnulacion = motivoAnulacion; }

    public String getSnapshotClienteNombre() { return snapshotClienteNombre; }
    public void setSnapshotClienteNombre(String snapshotClienteNombre) { this.snapshotClienteNombre = snapshotClienteNombre; }

    public String getSnapshotClienteNit() { return snapshotClienteNit; }
    public void setSnapshotClienteNit(String snapshotClienteNit) { this.snapshotClienteNit = snapshotClienteNit; }

    public String getSnapshotSedeNombre() { return snapshotSedeNombre; }
    public void setSnapshotSedeNombre(String snapshotSedeNombre) { this.snapshotSedeNombre = snapshotSedeNombre; }

    public List<PagoAbono> getPagos() { return pagos; }
    public void setPagos(List<PagoAbono> pagos) { this.pagos = pagos; }
}
