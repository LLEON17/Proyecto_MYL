// Paquete de entidades JPA del sistema M&L
package com.myl.seguridad.model;

import jakarta.persistence.*;

import java.time.LocalDate;

/**
 * Entidad JPA mapeada a la tabla "equipos_garantias".
 * Registra los dispositivos instalados con número serial, proveedor de respaldo,
 * vigencia de garantía en meses y estado para trazabilidad postventa.
 */
@Entity
@Table(name = "equipos_garantias")
public class EquipoGarantia {

    // Llave primaria autoincremental del equipo registrado
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Cliente propietario o custodio del equipo instalado
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    // Sucursal o sede específica donde quedó instalado el hardware (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "sucursal_id")
    private Sucursal sucursal;

    // Orden de servicio asociada al montaje o suministro (opcional)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "orden_servicio_id")
    private OrdenServicio ordenServicio;

    // Proveedor o fabricante encargado de responder por la garantía
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "proveedor_id", nullable = false)
    private Proveedor proveedor;

    // Referencia comercial o modelo técnico del equipo
    @Column(nullable = false, length = 160)
    private String modelo;

    // Serial físico único del fabricante para verificación de garantía
    @Column(name = "numero_serial", nullable = false, length = 100)
    private String numeroSerial;

    // Fecha de instalación o entrega al cliente
    @Column(name = "fecha_instalacion", nullable = false)
    private LocalDate fechaInstalacion;

    // Plazo total de cobertura otorgado en meses (por defecto 12)
    @Column(name = "garantia_meses", nullable = false)
    private Integer garantiaMeses = 12;

    // Fecha calculada de expiración de la garantía
    @Column(name = "fecha_vence_garantia", nullable = false)
    private LocalDate fechaVenceGarantia;

    // Estado de cobertura ("Vigente", "En Trámite", "Vencida")
    @Column(nullable = false, length = 40)
    private String estado = "Vigente";

    // Condiciones específicas de cobertura, exclusiones o notas de fabricante
    @Column(name = "condiciones_garantia", columnDefinition = "TEXT")
    private String condicionesGarantia;

    // --- Getters y Setters ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Cliente getCliente() { return cliente; }
    public void setCliente(Cliente cliente) { this.cliente = cliente; }

    public Sucursal getSucursal() { return sucursal; }
    public void setSucursal(Sucursal sucursal) { this.sucursal = sucursal; }

    public OrdenServicio getOrdenServicio() { return ordenServicio; }
    public void setOrdenServicio(OrdenServicio ordenServicio) { this.ordenServicio = ordenServicio; }

    public Proveedor getProveedor() { return proveedor; }
    public void setProveedor(Proveedor proveedor) { this.proveedor = proveedor; }

    public String getModelo() { return modelo; }
    public void setModelo(String modelo) { this.modelo = modelo; }

    public String getNumeroSerial() { return numeroSerial; }
    public void setNumeroSerial(String numeroSerial) { this.numeroSerial = numeroSerial; }

    public LocalDate getFechaInstalacion() { return fechaInstalacion; }
    public void setFechaInstalacion(LocalDate fechaInstalacion) { this.fechaInstalacion = fechaInstalacion; }

    public Integer getGarantiaMeses() { return garantiaMeses; }
    public void setGarantiaMeses(Integer garantiaMeses) { this.garantiaMeses = garantiaMeses; }

    public LocalDate getFechaVenceGarantia() { return fechaVenceGarantia; }
    public void setFechaVenceGarantia(LocalDate fechaVenceGarantia) { this.fechaVenceGarantia = fechaVenceGarantia; }

    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }

    public String getCondicionesGarantia() { return condicionesGarantia; }
    public void setCondicionesGarantia(String condicionesGarantia) { this.condicionesGarantia = condicionesGarantia; }
}
